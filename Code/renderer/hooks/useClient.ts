import { useEffect, useState } from 'react';
import { StreamChat, TokenOrProvider } from 'stream-chat';
import { User } from 'stream-chat';

export type UseClientProps = {
  apiKey: string;
  user: User;
  tokenOrProvider: TokenOrProvider;
}

export function useClient({ apiKey, user, tokenOrProvider }: UseClientProps) {
  const [chatClient, setChatClient] = useState<StreamChat | null>(null);

  useEffect(() => {
    async function initChat() {
      if (!user || !tokenOrProvider) {
        console.error('User or tokenOrProvider is missing');
        return;
      }

      try {
        const client = StreamChat.getInstance(apiKey);
        await client.connectUser(user, tokenOrProvider);
        setChatClient(client);
        console.log('Chat client initialized');
      } catch (error) {
        console.error('Error initializing chat client:', error);
      }
    }

    initChat();

    return () => {
      if (chatClient) {
        chatClient.disconnectUser();
      }
    };
  }, [apiKey, user, tokenOrProvider]);

  return chatClient;
}
