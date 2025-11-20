const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion } = require('mongodb');
const app = express();
const port = process.env.PORT || 3000;

// middleware
app.use(express.json());
app.use(cors());

const uri = process.env.URL;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

app.get('/', (req, res) => {
  res.send('Welcome Zap Shift Zone');
});

async function run() {
  try {
    await client.connect();
    const db = client.db('zapShiftDB');
    const parcelsCollection = db.collection('parcels');

    // Parcel API
    app.get('/parcels', async(req, res) => {
      const query = {}
      const {email} = req.query;

      if(email){
        query.senderEmail = email
      }
      const cursor = parcelsCollection.find(query)
      const result = await cursor.toArray()
      res.send(result)
    });

    app.post('/parcels', async (req, res) => {
      const parcel = req.body;
      const result = await parcelsCollection.insertOne(parcel);
      res.send(result);
    });

    await client.db('admin').command({ ping: 1 });
    console.log(
      'Pinged your deployment. You successfully connected to MongoDB!'
    );
  } finally {
    // await client.close();
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Zap Shift Server is running: ${port}`);
});
