import Image from "next/image";
import {DiscordServer} from "../../models/DiscordServer"
import {v4 as uuid} from 'uuid'
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import CreateServerForm from "./CreateServerForm";
import { useChatContext } from "stream-chat-react";
import { Channel } from "stream-chat";
import { useDiscordContext } from "../../context/DiscordContext";

export default function ServerList(): JSX.Element{
    const {client} = useChatContext();

    const{server: activeServer, changeServer} = useDiscordContext();

    const [serverList, setServerList] = useState<DiscordServer[]>([]);
    const [showCreateServerForm, setShowCreateServerForm] = useState(false);

    const loadServerList = useCallback(async (): Promise<void> => { 
        const channels = await client.queryChannels({
            type: 'messaging',
            members: {$in: [client.userID as string]},
        });
        console.log("LOAD SERVER LIST")
        const serverSet: Set<DiscordServer> = new Set(
            channels
                .map((channel : Channel) => {
                    console.log("LOAD SERVER LISTCHANNEL FILTER", channel)
                    return {
                        id: channel.data?.data?.id,
                        name: (channel.data?.data?.server as string) ?? 'Unknown',
                        image: channel.data?.data?.image,
                    };
                })
                .filter((server : DiscordServer) => server.name !== 'Unknown')
                .filter(
                    (
                        server: DiscordServer, index, self) =>
                            index ===
                        self.findIndex((serverObject) => serverObject.name == server.name)
                    )
                );
                const serverArray = Array.from(serverSet.values());
                setServerList(serverArray);
                if (serverArray.length > 0){
                    changeServer(serverArray[0], client);
                }
    }, [client, changeServer]);

    useEffect(() => {
      loadServerList();
    }, [loadServerList])
    

    return <div className = 'bg-zinc-900 w-[70px] h-full flex flex-col items-center'>
        <button
        className={`block p-3 aspect-square sidebar-icon border-b-2 border-b-gray-200 ${
        activeServer === undefined ? '' : ''
        }`}
        onClick={() => changeServer(undefined, client)}
        >
            <div className="rounded-icon phiscord-icon phiscord-icon-background">
    </div>
        </button>
        {serverList.map((server) => (
                    <button
                        key={server.id}
                        className={`p-2 sidebar-icon ${server.id === activeServer?.id ? '' : 'selected-icon'}`}
                        onClick={() => changeServer(server, client)}
                    >
                        {server.image && checkIfUrl(server.image) ? (
                            <Image
                                className="rounded-icon w-[45px] h-[45px] center"
                                src={server.image}
                                width={50}
                                height={50}
                                alt=""
                            />
                        ) : (
                            <span className="rounded-icon bg-slate-600 w-[45px] h-[45px] flex items-center justify-center text-sm">
                                {server.name.charAt(0)}
                            </span>
                        )}
                    </button>
        ))}

     <button
        onClick={() => setShowCreateServerForm(true)}
        className="flex items-center justify-center rounded-icon bg-slate-200 p-2 my-2 text-2xl font-light h-12 w-12 text-green-400 hover:bg-green-500 hover:text-white hover:rounded-xl transition-all duration-200"
      >
        <span className="inline-block">+</span>
      </button>
      <CreateServerForm isOpen={showCreateServerForm} onClose={() => setShowCreateServerForm(false)} />
    </div>
}

function checkIfUrl(path: string): Boolean{
    try{
        const _ = new URL(path);
        return true;
    } catch (_){
        return path.startsWith('/');
    }
}