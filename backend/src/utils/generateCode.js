const Counter = require('../models/Counter');

/**
 * Sinh mã nghiệp vụ tự động theo tiền tố (VD: DG001, S001, NXB001, NV001)
 * Sử dụng Counter atomic để tránh trùng mã khi vượt mốc 999.
 */
const generateCode = async (Model, field, prefix, padLength = 3) => {
  const existingCounter = await Counter.findById(prefix);
  if (!existingCounter) {
    const regex = new RegExp(`^${prefix}\\d+$`);
    const records = await Model.find({ [field]: regex }).select(field).lean();
    let maxSeq = 0;
    for (const r of records) {
      const num = parseInt(r[field].slice(prefix.length), 10);
      if (!Number.isNaN(num) && num > maxSeq) {
        maxSeq = num;
      }
    }
    await Counter.findOneAndUpdate(
      { _id: prefix },
      { $setOnInsert: { seq: maxSeq } },
      { upsert: true }
    );
  }

  const counter = await Counter.findOneAndUpdate(
    { _id: prefix },
    { $inc: { seq: 1 } },
    { upsert: true, new: true }
  );

  return `${prefix}${String(counter.seq).padStart(padLength, '0')}`;
};

module.exports = { generateCode };
