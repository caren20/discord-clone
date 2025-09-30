import { NextApiRequest, NextApiResponse } from 'next';
import { StreamChat } from 'stream-chat';

import 'dotenv/config';

const apiKey = 'nmnen6mckqwh'; // Your Stream API key
const apiSecret = "qc7s4t7ugadn3tt27hcxzwahc2xxvh263kfbep7jd3axh392tz7v2krc2wtbybhg"

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const serverClient = StreamChat.getInstance(
        apiKey,
        apiSecret
    );

    try {
        const body = await req.body;
        console.log('[/api/token] Body:', body);

        const userId = body?.userId;

        if (!userId) {
            console.error('User ID not provided in the request body');
            return new Response('User ID not provided', { status: 400 });
        }

        const token = serverClient.createToken(userId);
        console.log('Token generated:', token);

        const response = {
            userId: userId,
            token: token,
        };

        return res.status(200).json(response)

    } catch (error) {
        console.error('Error in /api/token:', error);
        return res.status(500)
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}