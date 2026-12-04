const app = require("./app");
const config = require("./app/config");
const MongoDB = require("./app/utils/mongodb.util");
const { ensureSampleData } = require("./app/utils/seed.util");
const { migratePlaintextPasswords } = require("./app/utils/password.util");

async function startServer() {
  try {
    const client = await MongoDB.connect(config.db.uri);
    console.log("Connected to QuanLyMuonSach database!");

    await ensureSampleData(client);
    await migratePlaintextPasswords(client);

    const PORT = config.app.port;
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.log("Cannot connect to the database!", error);
    process.exit();
  }
}

startServer();
