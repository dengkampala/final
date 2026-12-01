const mongoose = require('mongoose');
const MongoClient = mongoose.mongo ? mongoose.mongo.MongoClient : require('mongodb').MongoClient;

const LOCAL_URI = 'mongodb://localhost:27017/campus360';
const ATLAS_URI = 'mongodb+srv://gunasimon643_db_user:2GAnaivYhFnxQFfU@cluster0.c8oodpd.mongodb.net/campus360?retryWrites=true&w=majority';

async function copyAll() {
  console.log('Connecting to local MongoDB and Atlas...');
  const localClient = await MongoClient.connect(LOCAL_URI);
  const atlasClient = await MongoClient.connect(ATLAS_URI);

  const localDb = localClient.db('campus360');
  const atlasDb = atlasClient.db('campus360');

  const collections = await localDb.listCollections().toArray();
  console.log(`Found ${collections.length} collections to copy.\n`);

  for (const col of collections) {
    const name = col.name;
    if (name.startsWith('system.')) continue;

    const data = await localDb.collection(name).find().toArray();
    if (data.length > 0) {
      await atlasDb.collection(name).deleteMany({});
      await atlasDb.collection(name).insertMany(data);
      console.log(`✅ Copied "${name}": ${data.length} documents`);
    } else {
      console.log(`ℹ️ Collection "${name}" is empty, skipped.`);
    }
  }

  console.log('\n🎉 ALL COLLECTIONS COPIED TO ATLAS SUCCESSFULLY!');
  await localClient.close();
  await atlasClient.close();
}

copyAll().catch(console.error);
