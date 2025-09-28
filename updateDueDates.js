const mongoose = require('mongoose');
require('dotenv').config();

async function main() {
  await mongoose.connect(process.env.MONGO_URI);

  const Issue = require('./models/IssuedBook');

  await Issue.updateMany(
    {},
    { $set: { issuedAt: new Date("2025-06-20T10:00:00Z") } }
  );
  console.log("Updated issuedAt dates to before 8/7/2025.");
  await mongoose.disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
