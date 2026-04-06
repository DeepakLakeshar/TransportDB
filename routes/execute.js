const express = require('express');
const router = express.Router();
const { getDB } = require('../config/db');

// ─── Smart query parser ───────────────────────────────────────────
function parseQuery(raw) {
  const q = raw.trim().replace(/\n/g, ' ');

  // show collections
  if (q === 'show collections') return { type: 'show_collections' };
  if (q === 'show dbs' || q === 'show databases') return { type: 'show_dbs' };

  // db.collection.method(args) with optional chaining .sort().limit().skip()
  const baseMatch = q.match(/^db\.([a-zA-Z_][a-zA-Z0-9_]*)\.([a-zA-Z]+)\(/);
  if (!baseMatch) throw new Error('❌ Invalid syntax. Use: db.collection.method(args)');

  const collection = baseMatch[1];
  const method = baseMatch[2];
  const openParen = baseMatch[0].length - 1;

  // Extract balanced args
  let depth = 0, i = openParen, argsEnd = -1;
  for (; i < q.length; i++) {
    if (q[i] === '(') depth++;
    else if (q[i] === ')') { depth--; if (depth === 0) { argsEnd = i; break; } }
  }
  if (argsEnd === -1) throw new Error('❌ Unmatched parentheses');
  const argsStr = q.substring(openParen + 1, argsEnd);

  // Check for chaining (.sort(), .limit(), .skip())
  const chain = q.substring(argsEnd + 1);
  const sortMatch  = chain.match(/\.sort\(([^)]+)\)/);
  const limitMatch = chain.match(/\.limit\((\d+)\)/);
  const skipMatch  = chain.match(/\.skip\((\d+)\)/);
  const countMatch = chain.match(/\.count\(\)/);

  // Parse args safely using Function constructor (allows MongoDB operators)
  let args = [];
  if (argsStr.trim()) {
    try {
      args = new Function('return [' + argsStr + ']')();
    } catch (e) {
      throw new Error('❌ Syntax error in arguments: ' + e.message);
    }
  }

  return {
    type: 'db_op', collection, method, args,
    sort:  sortMatch  ? new Function('return ' + sortMatch[1])()  : null,
    limit: limitMatch ? parseInt(limitMatch[1]) : null,
    skip:  skipMatch  ? parseInt(skipMatch[1])  : 0,
    count: !!countMatch
  };
}

// POST /api/execute
router.post('/', async (req, res) => {
  const { query } = req.body;
  if (!query?.trim()) return res.status(400).json({ success: false, error: 'No query provided' });

  const startTime = Date.now();
  try {
    const db  = getDB();
    const parsed = parseQuery(query);

    // ── Special commands ────────────────────────────────────────────
    if (parsed.type === 'show_collections') {
      const colls = await db.listCollections().toArray();
      return res.json({ success: true, result: colls.map(c => c.name), message: `${colls.length} collection(s)`, ms: Date.now() - startTime });
    }
    if (parsed.type === 'show_dbs') {
      return res.json({ success: true, result: ['TransportDB'], message: '1 database', ms: Date.now() - startTime });
    }

    // ── DB operations ───────────────────────────────────────────────
    const { collection, method, args, sort, limit, skip, count } = parsed;
    const coll = db.collection(collection);
    let result, message;

    switch (method) {
      case 'find': {
        let cursor = coll.find(args[0] || {}, { projection: args[1] });
        if (sort)  cursor = cursor.sort(sort);
        if (skip)  cursor = cursor.skip(skip);
        if (limit) cursor = cursor.limit(limit);
        if (count) { result = await cursor.count ? await coll.countDocuments(args[0]||{}) : (await cursor.toArray()).length; message = `Count: ${result}`; break; }
        result = await cursor.toArray();
        message = `✓ Found ${result.length} document(s)`;
        break;
      }
      case 'findOne':
        result = await coll.findOne(args[0] || {}, { projection: args[1] });
        message = result ? '✓ Found 1 document' : '⚠ No document matched';
        break;
      case 'insertOne': {
        const r = await coll.insertOne(args[0]);
        result = { acknowledged: true, insertedId: r.insertedId.toString() };
        message = `✓ 1 document inserted`;
        break;
      }
      case 'insertMany': {
        const r = await coll.insertMany(args[0]);
        result = { acknowledged: true, insertedCount: r.insertedCount, insertedIds: Object.values(r.insertedIds).map(id => id.toString()) };
        message = `✓ ${r.insertedCount} document(s) inserted`;
        break;
      }
      case 'updateOne': {
        const r = await coll.updateOne(args[0], args[1], args[2] || {});
        result = { acknowledged: true, matchedCount: r.matchedCount, modifiedCount: r.modifiedCount, upsertedCount: r.upsertedCount };
        message = `✓ Matched: ${r.matchedCount}, Modified: ${r.modifiedCount}`;
        break;
      }
      case 'updateMany': {
        const r = await coll.updateMany(args[0], args[1], args[2] || {});
        result = { acknowledged: true, matchedCount: r.matchedCount, modifiedCount: r.modifiedCount };
        message = `✓ Matched: ${r.matchedCount}, Modified: ${r.modifiedCount}`;
        break;
      }
      case 'replaceOne': {
        const r = await coll.replaceOne(args[0], args[1]);
        result = { acknowledged: true, matchedCount: r.matchedCount, modifiedCount: r.modifiedCount };
        message = `✓ Matched: ${r.matchedCount}, Modified: ${r.modifiedCount}`;
        break;
      }
      case 'deleteOne': {
        const r = await coll.deleteOne(args[0]);
        result = { acknowledged: true, deletedCount: r.deletedCount };
        message = r.deletedCount > 0 ? `✓ ${r.deletedCount} document deleted` : '⚠ No document matched';
        break;
      }
      case 'deleteMany': {
        const r = await coll.deleteMany(args[0]);
        result = { acknowledged: true, deletedCount: r.deletedCount };
        message = `✓ ${r.deletedCount} document(s) deleted`;
        break;
      }
      case 'countDocuments':
        result = await coll.countDocuments(args[0] || {});
        message = `✓ Count: ${result}`;
        break;
      case 'estimatedDocumentCount':
        result = await coll.estimatedDocumentCount();
        message = `✓ Estimated count: ${result}`;
        break;
      case 'distinct':
        result = await coll.distinct(args[0], args[1] || {});
        message = `✓ ${result.length} distinct value(s) for "${args[0]}"`;
        break;
      case 'aggregate':
        result = await coll.aggregate(args[0]).toArray();
        message = `✓ ${result.length} document(s) returned`;
        break;
      case 'createIndex': {
        const name = await coll.createIndex(args[0], args[1] || {});
        result = { indexName: name };
        message = `✓ Index "${name}" created`;
        break;
      }
      case 'getIndexes':
      case 'indexes':
        result = await coll.indexes();
        message = `✓ ${result.length} index(es) on ${collection}`;
        break;
      case 'dropIndex': {
        result = await coll.dropIndex(args[0]);
        message = `✓ Index dropped`;
        break;
      }
      case 'dropIndexes':
        result = await coll.dropIndexes();
        message = `✓ All non-_id indexes dropped`;
        break;
      case 'drop':
        result = await coll.drop().catch(() => false);
        message = result ? `✓ Collection "${collection}" dropped` : `⚠ Collection not found`;
        break;
      case 'drop':
        result = await coll.drop().catch(()=>false);
        message = `Collection "${collection}" dropped`;
        break;
      default:
        return res.status(400).json({ success: false, error: `❌ Unknown method: "${method}". Supported: find, findOne, insertOne, insertMany, updateOne, updateMany, deleteOne, deleteMany, replaceOne, countDocuments, distinct, aggregate, createIndex, getIndexes, dropIndex, drop` });
    }

    res.json({ success: true, result, message, collection, method, ms: Date.now() - startTime });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message, ms: Date.now() - startTime });
  }
});

module.exports = router;
