import { Router } from 'express';
import Application, { STATUSES } from '../models/Application.js';
import { applicationsToCsv, parseApplicationQuery } from '../lib/applications.js';

const router = Router();
const FIELDS = ['company', 'role', 'status', 'deadline', 'notes'];

// Only accept known fields from the client
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => f in body).map((f) => [f, body[f]]));
const notFound = (res) => res.status(404).json({ message: 'Application not found' });

function findApplications(filter, sort, skip, limit) {
  if (sort.deadline === 1) {
    const pipeline = [
      { $match: filter },
      {
        $addFields: {
          _deadlineMissing: {
            $cond: [{ $eq: [{ $ifNull: ['$deadline', null] }, null] }, 1, 0],
          },
        },
      },
      { $sort: { _deadlineMissing: 1, deadline: 1, createdAt: -1 } },
    ];
    if (skip !== undefined) pipeline.push({ $skip: skip });
    if (limit !== undefined) pipeline.push({ $limit: limit });
    pipeline.push({ $project: { _deadlineMissing: 0 } });
    return Application.aggregate(pipeline);
  }

  let query = Application.find(filter).sort(sort);
  if (skip !== undefined) query = query.skip(skip);
  if (limit !== undefined) query = query.limit(limit);
  return query;
}

router.get('/export.csv', async (req, res) => {
  const { filter, sort } = parseApplicationQuery(req.query);
  const query = findApplications(filter, sort);
  const applications =
    sort.deadline === 1 ? await query : await query.lean();
  res
    .type('text/csv')
    .attachment('job-applications.csv')
    .send(applicationsToCsv(applications));
});

router.get('/', async (req, res) => {
  const { filter, page, limit, sort } = parseApplicationQuery(req.query);
  const now = new Date();
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const inSevenDays = new Date(startOfToday);
  inSevenDays.setUTCDate(inSevenDays.getUTCDate() + 7);

  const [items, total, counts, upcomingDeadlines] = await Promise.all([
    findApplications(filter, sort, (page - 1) * limit, limit),
    Application.countDocuments(filter),
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.countDocuments({
      deadline: { $gte: startOfToday, $lt: inSevenDays },
    }),
  ]);
  const statusCounts = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  for (const { _id, count } of counts) statusCounts[_id] = count;

  res.json({
    items,
    total,
    page,
    limit,
    pages: Math.ceil(total / limit),
    summary: {
      total: Object.values(statusCounts).reduce((sum, count) => sum + count, 0),
      statusCounts,
      upcomingDeadlines,
    },
  });
});

router.post('/', async (req, res) => {
  res.status(201).json(await Application.create(pick(req.body)));
});

router.put('/:id', async (req, res) => {
  const doc = await Application.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true,
    runValidators: true,
  });
  doc ? res.json(doc) : notFound(res);
});

router.delete('/:id', async (req, res) => {
  const doc = await Application.findByIdAndDelete(req.params.id);
  doc ? res.status(204).end() : notFound(res);
});

export default router;
