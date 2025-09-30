import { useState, useEffect, useCallback } from 'react';
import { useDiscordContext } from "../../context/DiscordContext";
import TrayList from "../tray/TrayList";
import CategoryItem from "./CategoryItem";
import ChannelForm from "./ChannelForm/ChannelForm";
import ChannelListBar from "./sidebar/ChannelListBar";
import CallList from './CallList/CallList';
import { useChatContext } from 'stream-chat-react';
import UserRow from '../UserRow';
import { UserObject } from '../../models/UserObject';
import { PersonIcon } from '../Icons';
import Image from 'next/image';

const DirectPreview = ({ channel }: { channel: any }): JSX.Element => {
  const members = Object.values(channel.state.members).filter(({ user }) => user.id !== channel.client.userID);

  if (members.length === 0) {
    return null;
  }

  const user = members[0]?.user;

  return (
    <div className="flex items-center justify-start w-full space-x-4 my-2">
      {user.image && (
        <Image
          src={user.image}
          width={40}
          height={40}
          alt={user.name}
          className='w-8 h-8 rounded-full'
        />
      )}
      {!user.image && <PersonIcon />}
      <p>
        <span className="block text-white">{user.fullName || user.name}</span>
      </p>
    </div>
  );
};

export default function ChannelListType(): JSX.Element {
  const [isChannelFormOpen, setChannelFormOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [users, setUsers] = useState<UserObject[]>([]);
  const { client, setActiveChannel } = useChatContext();

  const handleOpenForm = (category: string) => {
    setSelectedCategory(category);
    setChannelFormOpen(true);
  };

  const handleCloseForm = () => {
    setChannelFormOpen(false);
    setSelectedCategory(null);
  };

  const { server, channelsByCategories } = useDiscordContext();

  const loadUsers = useCallback(async () => {
    const response = await client.queryUsers({});
    const users: UserObject[] = response.users
      .filter((user) => user.role !== 'admin' && user.role !== 'owner')
      .map((user) => ({
        id: user.id,
        name: user.name ?? user.id,
        image: user.image as string,
        online: user.online,
        lastOnline: user.last_active,
      }));
    if (users) setUsers(users);
  }, [client]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const userChanged = useCallback(async (user: UserObject) => {
    try {
      const memberIds = [client.userID!, user.id].sort(); // Sort to ensure the same order
      const channelId = memberIds.join('-'); // Create a unique identifier

      const distinctChannel = client.channel('messaging', channelId, {
        members: memberIds,
      });
      const response = await distinctChannel.create();
      console.log("Created distinctChannel:", response);
      console.log("Channel details:", distinctChannel);
      setActiveChannel(distinctChannel); // Set the active channel
      console.log(`Direct message channel with ${user.name} started.`);
    } catch (error) {
      console.error('Error starting direct message channel:', error);
    }
  }, [client, setActiveChannel]);

  if (!server) {
    return (
      <div className='w-72 bg-gray-900 h-full flex flex-col items-start'>
        <ChannelListBar serverName='Direct Message' />
    
        <div className="text-white">
          {users.map((user) => (
            <button key={user.id} className="w-full text-left p-2 " onClick={() => userChanged(user)}>
              <DirectPreview key={user.id} channel={{ state: { members: [{ user }] }, client }} />
            </button>
          ))}
        </div>
        <TrayList />
      </div>
    );
  }

  return (
    <div className='w-72 bg-gray-900 h-full flex flex-col items-start'>
      <ChannelListBar serverName={server?.name} />
      
      {server.name === 'Direct Messages' ? (
        <div className="bg-green-500 max-h-64 overflow-y-scroll">
          {users.map((user) => (
            <button key={user.id} className="w-full text-left p-2" onClick={() => userChanged(user)}>
              <UserRow key={user.id} user={user} userChanged={() => {}} />
            </button>
          ))}
        </div>
      ) : (
        <div className="">
          {Array.from(channelsByCategories.keys()).map((category, index) => (
            <CategoryItem
              key={`${category}-${index}`}
              category={category}
              serverName={server.name}
              channels={channelsByCategories.get(category) || []}
              onAddChannel={handleOpenForm}
            />
          ))}
        </div>
      )}

      <CallList />
      <ChannelForm isOpen={isChannelFormOpen} onClose={handleCloseForm} />
      <TrayList />

      {server.name === 'Direct Messages' && users.length > 0 && (
        <DirectPreview channel={{ state: { members: users.map(user => ({ user })) }, client }} />
      )}
    </div>
  );
}
