import { useState } from "react";
import { DownIcon, UpIcon } from "../../Icons";
import { menu } from "./menu";
import MenuRow from "./MenuRow";
import { useChatContext } from "stream-chat-react";
import { useDiscordContext } from "../../../context/DiscordContext";

export default function ChannelListBar({
    serverName,
}: {
    serverName: string;
}): JSX.Element {
    const [menuOpen, setMenuOpen] = useState(false);
    const { client } = useChatContext();
    const { server: activeServer, leaveServer } = useDiscordContext();

    const handleLeaveServer = async (channelId: string) => {
        try {
            const channel = client.channel('messaging', channelId);
            await channel.removeMembers([client.userID as string]);
            // Assuming loadServerList is a function available in context to reload the server list
            leaveServer(client, channelId);
        } catch (error) {
            console.error('Error leaving the server:', error);
        }
    };

    const handleMenuClick = (optionName: string) => {
        if (optionName === 'Leave Server') {
            if (activeServer) {
                handleLeaveServer(activeServer.id);
            } else {
                console.error('No active server to leave.');
            }
        }
        setMenuOpen(false);
    };

    return (
        <div className="w-full relative bg-indigo-900">
            <button
                className={`border-black flex w-full items-center justify-between p-4 border b-2 ${
                    menuOpen ? 'bg-darkgrey' : ''
                } border-darkgrey hover:bg-gray-800`}
                onClick={() => setMenuOpen((currentValue) => !currentValue)}
            >
                <h2 className="text-m font-bold text-white">{serverName}</h2>
                {menuOpen ? <UpIcon /> : <DownIcon />}
            </button>

            {menuOpen && (
                <div className="absolute w-full p-3 z-5">
                    <div className="w-full bg-zinc-800 p-2 shadow-lg rounded-md text-white text-sm">
                        <h2>Menu</h2>
                        {menu.map((option) => (
                            <button
                                key={option.name}
                                className="w-full"
                                onClick={() => handleMenuClick(option.name)}
                            >
                                <MenuRow {...option} />
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
