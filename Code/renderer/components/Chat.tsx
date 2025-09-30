import { useEffect } from 'react';
import { User } from 'stream-chat';
import {
  Chat,
  Channel,
  MessageList,
  MessageInput,
  Thread,
  Window,
  ChannelList,
} from 'stream-chat-react';
import 'stream-chat-react/dist/css/v2/index.css';
import { useClient } from '../hooks/useClient';
import ServerList from './ServerList/ServerList';
import ChannelListType from './ChannelList/ChannelListType';
import CustomDate from './ChatList/CustomDate/CustomDate';
import ChannelHeader from './ChatList/CustomDate/ChannelHeader/ChannelHeader';
import CustomMessage from './ChatList/CustomDate/CustomMessage/CustomMessage';
import { useVideoClient } from '../hooks/useVideoClient';
import { StreamVideo } from '@stream-io/video-react-sdk';
import { useDiscordContext } from '../context/DiscordContext';
import MyCall from './Call/Call';
import { EmojiPicker } from 'stream-chat-react/emojis';
import CustomAttachment from './ChatList/CustomAttachment/CustomAttachment';


export default function MyChat({
  apiKey,
  user,
  token,
}: {
  apiKey: string;
  user: User;
  token: string;
}) {
  const chatClient = useClient({
    apiKey,
    user,
    tokenOrProvider: token,
  });
  const videoClient = useVideoClient({
    apiKey,
    user,
    tokenOrProvider: token,
  });
  const { callId } = useDiscordContext();

  useEffect(() => {
    console.log('Chat client:', chatClient);
  }, [chatClient]);

  if (!chatClient) {
    console.log('Loading chat client...');
    return <div>Loading chat client...</div>;
  }

  if (!videoClient) {
    console.log('Loading Video client...');
    return <div>Loading video client...</div>;
  }

  console.log('Chat client initialized and ready');
  console.log('Rendering MyChat component with user:', user);

  return (
    <StreamVideo client={videoClient}>
      <Chat client={chatClient} theme="messaging dark">
        <section className="flex h-screen w-screen">
          <ServerList />
          <div className="w-3/12">
            <ChannelList List={ChannelListType} />
          </div>
          <div className="w-9/12 bg-black">
            {callId && <MyCall callId={callId} />}
            {!callId && (
              <Channel
                Attachment={CustomAttachment}
                DateSeparator={CustomDate}
                HeaderComponent={ChannelHeader}
                Message={CustomMessage}
                EmojiPicker={EmojiPicker}
              >
                <Window>
                  <MessageList />
                  <MessageInput />
                </Window>
                <Thread />
              </Channel>
            )}
          </div>
        </section>
      </Chat>
    </StreamVideo>
  );
}
