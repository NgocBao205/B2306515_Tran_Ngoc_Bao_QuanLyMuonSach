/**
 * Sinh mã nghiệp vụ tự động theo tiền tố (VD: DG001, S001, NXB001, NV001)
 * @param {import('mongoose').Model} Model - Mongoose Model cần truy vấn
 * @param {string} field - Tên trường chứa mã (VD: 'MaDocGia', 'MaSach')
 * @param {string} prefix - Tiền tố mã (VD: 'DG', 'S', 'NXB', 'NV')
 * @param {number} padLength - Độ dài phần số (mặc định 3)
 * @returns {Promise<string>} Mã mới được sinh ra
 */
const generateCode = async (Model, field, prefix, padLength = 3) => {
  const regex = new RegExp(`^${prefix}\\d+$`);
  const lastRecord = await Model.findOne({ [field]: regex })
    .sort({ [field]: -1 })
    .select(field)
    .lean();

  if (!lastRecord || !lastRecord[field]) {
    return `${prefix}${'1'.padStart(padLength, '0')}`;
  }

  const currentNumber = parseInt(lastRecord[field].slice(prefix.length), 10);
  const nextNumber = Number.isNaN(currentNumber) ? 1 : currentNumber + 1;
  return `${prefix}${String(nextNumber).padStart(padLength, '0')}`;
};

module.exports = { generateCode };
