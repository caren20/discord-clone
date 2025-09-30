import { useState } from "react";
import { Channel } from "stream-chat";
import { DefaultStreamChatGenerics } from "stream-chat-react";
import { DownIcon, PlusIcon } from "../Icons";
import CustomChannelPreview from "./CustomChannelPreview";

type CategoryItemProps = {
  category: string;
  channels: Channel<DefaultStreamChatGenerics>[];
  serverName: string;
  onAddChannel: (category: string) => void;
};

export default function CategoryItem({
  category,
  serverName,
  channels,
  onAddChannel,
}: CategoryItemProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="mb-5">
      <div className="flex w-100 items-center text-white p-2">
        <button
          className="flex items-center justify-start"
          onClick={() => setIsOpen((currentValue) => !currentValue)}
        >
          <div
            className={`${
              isOpen ? "" : "rotate-90"
            } transition-all ease-in-out duration-200`}
          >
            <DownIcon />
          </div>
          <span className="inline-block uppercase text-sm font-bold px-2">
            {category}
          </span>
        </button>
        <button
          className="inline-block create-button"
          onClick={() => onAddChannel(category)}
        >
          <PlusIcon />
        </button>
      </div>
      {isOpen && (
        <div>
          {channels.map((channel) => (
            <CustomChannelPreview
              key={channel.id}
              channel={channel}
              className="w-full"
            />
          ))}
        </div>
      )}
    </div>
  );
}
