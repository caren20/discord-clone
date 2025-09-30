import Image from "next/image";
import { useState } from "react";
import { MessageOptions, ReactionSelector, ReactionsList, useChatContext, useMessageContext } from "stream-chat-react";
import Options from "./Options";

export default function CustomMessage(): JSX.Element {
  const { client } = useChatContext();
  const { message } = useMessageContext();
  const [showOptions, setShowOptions] = useState(false);
  const [showReactions, setShowReactions] = useState(false);

  const isCurrentUser = message.user?.id === client.userID;

  return (
    <div
      onMouseEnter={() => isCurrentUser && setShowOptions(true)}
      onMouseLeave={() => setShowOptions(false)}
      className={`flex relative p-2 rounded-md transition-colors ease-in-out duration-200 ${
        isCurrentUser ? "" : "hover:bg-indigo-950"
      }`}
      style={{
        alignSelf: isCurrentUser ? "flex-end" : "flex-start",
        flexDirection: isCurrentUser ? "row-reverse" : "row",
      }}
    >
      {!isCurrentUser && (
        <Image
          className="rounded-full aspect-square object-cover w-10 h-10"
          width={40}
          height={40}
          src={message.user?.image || 'https://getstream.io/random_png/'}
          alt="User avatar"
        />
      )}
      <div className={`${isCurrentUser ? "text-right" : "ml-2"}`}>
        {isCurrentUser && showOptions && (
          <Options showEmojiReactions={setShowReactions} />
        )}
        {showReactions && (
          <div className="absolute">
            <ReactionSelector />
          </div>
        )}
        <div className={`p-2 rounded-lg ${isCurrentUser ? "bg-indigo-600 h-50" : ''} ${isCurrentUser ? "text-white" : "text-gray-100"}`} >
          {!isCurrentUser && (
            <div className="space-x-2">
              <span className="font-semibold text-sm">
                {message.user?.name}
              </span>
              {message.updated_at && (
                <span className="text-xs">
                  {formatDate(message.updated_at)}
                </span>
              )}
            </div>
          )}
          <p className="text-sm">{message.text}</p>
        </div>
        {isCurrentUser && <ReactionsList />}
      </div>
    </div>
  );

  function formatDate(date: Date | string): string {
    if (typeof date === 'string') {
      return date;
    }
    return `${date.toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })}`;
  }
}
