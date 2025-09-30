import { useChannelStateContext } from "stream-chat-react";
import { IconButton } from "@mui/material";
import CallIcon from "@mui/icons-material/Call";

export default function ChannelHeader(): JSX.Element {
  const { channel } = useChannelStateContext();
  const { name } = channel?.data || {};

  const handleCallClick = () => {
    
    console.log("Call button clicked");
  };

  const isDirectMessage = !name;

  return (
    <div className="flex items-center justify-between border-b-2 border-b-gray-200 p-2">
      <div className="flex items-start">
        <span className="text-xs text-gray-100" style={{ lineHeight: '1rem', marginRight: '0.75rem' }}>#</span>
        <span className="font-bold lowercase text-gray-100" style={{ lineHeight: '1rem' }}>{name || 'Direct Message'}</span>
      </div>
      
      {isDirectMessage && (
        <IconButton onClick={handleCallClick} className="text-white">
          <CallIcon className="text-white selected-icon"/>
        </IconButton>
      )}
    </div>
  );
}
