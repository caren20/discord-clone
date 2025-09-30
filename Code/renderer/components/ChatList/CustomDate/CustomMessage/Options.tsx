import { Dispatch, SetStateAction } from "react";
import { Thread } from "../../../Icons";

export default function Options({
  showEmojiReactions,
}: {
  showEmojiReactions: Dispatch<SetStateAction<boolean>>;
}): JSX.Element {
  return (
    <div className="absolute flex items-center -top-6 right-2 h-6 rounded-md bg-zinc-800 border-2">
      <button 
        className="p-1 transition-color duration-200 ease-in-out hover:bg-gray-800"
      >
        <Thread className='w-5 h-5'></Thread>
      </button>
    </div>
  );
}
