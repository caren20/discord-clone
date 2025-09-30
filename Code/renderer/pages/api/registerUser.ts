import { NextApiRequest, NextApiResponse } from 'next';
import { StreamChat } from 'stream-chat';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase'; // Adjust the import paths as needed
import 'dotenv/config';

const apiKey = 'nmnen6mckqwh'; // Your Stream API key
const apiSecret = "qc7s4t7ugadn3tt27hcxzwahc2xxvh263kfbep7jd3axh392tz7v2krc2wtbybhg"

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      console.log('Received request body:', req.body);

      const serverClient = StreamChat.getInstance(apiKey, apiSecret);

      const { userId, email } = req.body; // Destructure the body without password
      console.log('[/api/register-user] Body:', req.body);

      if (!userId || !email) {
        console.error('Invalid request: userId or email is missing');
        return res.status(400).json({ error: 'Invalid request: userId or email is missing' });
      }

      // Check if the user exists in Firestore
      const userDoc = await getDoc(doc(db, 'Users', userId));
      console.log('Firestore document:', userDoc.exists() ? userDoc.data() : 'No document found');
      
      if (!userDoc.exists()) {
        console.error('User not found in Firestore');
        return res.status(404).json({ error: 'User not found in Firestore' });
      }

      // Register the user in Stream Chat
      const streamUser = await serverClient.upsertUser({
        id: userId,
        role: 'user',
        name: email,
        image: `https://getstream.io/random_png/?id=${userId}&name=${email}`,
      });
      console.log('User registered in Stream Chat:', streamUser);

      // Prepare the response object
      const response = {
        userId: userId,
        userName: email,
      };

      // Return the response as JSON
      return res.status(200).json(response);
    } catch (error) {
      console.error('Error registering user on Stream:', error);
      return res.status(500).json({ error: 'Server Error', details: error.message });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
