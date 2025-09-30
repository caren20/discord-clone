'use client';

import { MemberRequest, StreamVideoClient } from '@stream-io/video-react-sdk';
import { createContext, useCallback, useContext, useState } from 'react';
import { Channel, ChannelFilters, StreamChat } from 'stream-chat';
import { DefaultStreamChatGenerics } from 'stream-chat-react';
import { v4 as uuid } from 'uuid';
import { DiscordServer } from '../models/DiscordServer';
import { useRouter } from 'next/router';

type DiscordState = {
  server?: DiscordServer;
  callId: string | undefined;
  channelsByCategories: Map<string, Array<Channel<DefaultStreamChatGenerics>>>;
  changeServer: (server: DiscordServer | undefined, client: StreamChat) => void;
  createServer: (
    client: StreamChat,
    videoClient: StreamVideoClient,
    name: string,
    imageUrl: string,
    userIds: string[]
  ) => void;
  createChannel: (
    client: StreamChat,
    name: string,
    category: string,
    userIds: string[],
  ) => void;
  createCall: (
    client: StreamVideoClient,
    server: DiscordServer,
    channelName: string,
    userIds: string[]
  ) => Promise<void>;
  setCall: (callId: string | undefined) => void;
};

const initialValue: DiscordState = {
  server: undefined,
  callId: undefined,
  channelsByCategories: new Map(),
  changeServer: () => { },
  createServer: () => { },
  createChannel: () => { },
  createCall: async () => { },
  setCall: () => { },
};

const DiscordContext = createContext<DiscordState>(initialValue);

export const DiscordContextProvider = ({ children }: { children: React.ReactNode }) => {
  const [myState, setMyState] = useState<DiscordState>(initialValue);
  const router = useRouter();

  const changeServer = useCallback(
    async (server: DiscordServer | undefined, client: StreamChat) => {
      let filters: ChannelFilters = {
        type: 'messaging',
        members: { $in: [client.userID as string] }, //cmn show channels yg kt adalah members
      };

      if (!server) {
        //direct messages
        filters.member_count = 2;
      }

      const channels = await client.queryChannels(filters);
      const channelsByCategories = new Map<
        string,
        Array<Channel<DefaultStreamChatGenerics>>
      >();

      if (server) {
        const categories = new Set(
          channels
            .filter((channel) => {
              return channel.data?.data?.server === server.name;
            })
            .map((channel) => {
              return channel.data?.data?.category;
            })
        );

        for (const category of Array.from(categories)) {
          channelsByCategories.set(
            category,
            channels.filter((channel) => {
              return (
                channel.data?.data?.server === server.name &&
                channel.data?.data?.category === category
              );
            })
          );
        }

      } else {
        channelsByCategories.set('Direct Messages', channels);
      }

      setMyState((prevState) => {
        console.log("Updating state:", { ...prevState, server, channelsByCategories });
        return { ...prevState, server, channelsByCategories };
      });
    },
    [setMyState]
  );

  const createCall = useCallback(
    async (
      client: StreamVideoClient,
      server: DiscordServer,
      channelName: string,
      userIds: string[]
    ) => {
      const callId = uuid();
      const audioCall = client.call('default', callId);
      const audioChannelMembers: MemberRequest[] = userIds.map((userId) => {
        return {
          user_id: userId,
        };
      });
      try {
        const createdAudioCall = await audioCall.create({
          data: {
            custom: {
              serverId: server?.id,
              serverName: server?.name,
              callName: channelName,
            },
            members: audioChannelMembers,
          },
        });
        console.log(`[DiscordContext] created call with id: ${createdAudioCall.call.id}`);
        router.reload()
      } catch (error) {
        console.log(error);
      }
    },
    []
  );

  const createServer = useCallback(
    async (client: StreamChat, videoClient: StreamVideoClient, name: string, imageUrl: string, userIds: string[]
    ) => {
      const serverId = uuid();
      const messagingChannel = client.channel('messaging', uuid(), {
        name: 'Welcome!',
        members: userIds,
        data: {
          image: imageUrl,
          serverId: serverId,
          server: name,
          category: 'Text Channel',
        },
      });

      try {
        const response = await messagingChannel.create();
        console.log('[DiscordContext - createServer] Response:', response);
        const server: DiscordServer = {
          id: serverId,
          name: name,
          image: imageUrl,
        };
        await createCall(
          videoClient,
          server,
          'General Voice Channel',
          userIds
        );
        setMyState((prevState) => ({
          ...prevState,
          server,
        }));

      } catch (error) {
        console.log(error);
      }
    },
    [createCall]
  );

  const createChannel = useCallback(
    async (
      client: StreamChat,
      name: string,
      category: string,
      userIds: string[]
    ) => {
      console.log("Creating channel...");
      console.log("Channel name:", name);
      console.log("Category:", category);
      console.log("User IDs:", userIds);
      console.log("Server state:", myState.server);

      if (!client.userID) {
        console.error("User ID is not defined. Cannot create channel.");
        return;
      }


      let channelData = {
        name: name,
        members: userIds,
        data: {
          image: myState.server?.image,
          serverId: myState.server?.id,
          server: myState.server?.name,
          category: category,
        },
      };
      console.log('channel data', channelData);

      const channel = client.channel('messaging', uuid(), channelData);

      console.log("Channel object created:", channel);

      try {
        const response = await channel.create();
        console.log('Channel created successfully:', response);
        setMyState((prevState) => {
          const updatedChannels = prevState.channelsByCategories.get(category) || [];
          updatedChannels.push(channel);
          return {
            ...prevState,
            channelsByCategories: new Map(prevState.channelsByCategories).set(category, updatedChannels),
          };
        });
      } catch (error) {
        console.error('Error creating channel:', error);
      }
    },
    [myState.server]
  );

  const setCall = useCallback(
    (callId: string | undefined) => {
      setMyState((prevState) => ({ ...prevState, callId }));
    },
    [setMyState]
  );

  const store: DiscordState = {
    server: myState.server,
    callId: myState.callId,
    channelsByCategories: myState.channelsByCategories,
    changeServer,
    createServer,
    createChannel,
    createCall,
    setCall,
  };

  return (
    <DiscordContext.Provider value={store}>
      {children}
    </DiscordContext.Provider>
  );
};

export const useDiscordContext = () => useContext(DiscordContext);