const config = require("./app/config");
const MongoDB = require("./app/utils/mongodb.util");
const { ensureSampleData } = require("./app/utils/seed.util");

async function seedDatabase() {
  try {
    const client = await MongoDB.connect(config.db.uri);
    await ensureSampleData(client, true);
    process.exit(0);
  } catch (error) {
    console.error("Lỗi khi khởi tạo dữ liệu mẫu:", error);
    process.exit(1);
  }
}

seedDatabase();
