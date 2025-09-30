import { useSearchParams } from "next/navigation";
import { useRouter } from "next/router";
import { useCallback, useRef, useState, useEffect } from "react";
import { useChatContext } from "stream-chat-react";
import { UserObject } from "../../../models/UserObject";
import CloseIcon, { Speaker } from "../../Icons";
import UserRow from "../../UserRow";
import { useDiscordContext } from "../../../context/DiscordContext";
import { useStreamVideoClient } from "@stream-io/video-react-sdk";

interface CreateChannelFormProps {
  isOpen: boolean;
  onClose: () => void;
}

type FormState = {
  channelType: 'text' | 'voice';
  channelName: string;
  category: string;
  users: UserObject[];
}

export default function ChannelForm({ isOpen, onClose }: CreateChannelFormProps): JSX.Element {
  const params = useSearchParams();
  const category = params.get('category');

  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();

  const { client } = useChatContext();
  const videoClient = useStreamVideoClient();
  const{server, createChannel, createCall} = useDiscordContext();
  const initialState: FormState = {
    channelType: 'text',
    channelName: '',
    category: category ?? '',
    users: [],
  };
  const [formData, setFormData] = useState<FormState>(initialState);
  const [users, setUsers] = useState<UserObject[]>([]);

  const loadUsers = useCallback(async () => {
    const response = await client.queryUsers({});
    const users: UserObject[] = response.users
      .filter((user) => user.role !== 'admin' && user.role !== 'owner')
      .map((user) => {
        return {
          id: user.id,
          name: user.name ?? user.id,
          image: user.image as string,
          online: user.online,
          lastOnline: user.last_active,
        };
      });
    if (users) setUsers(users);
  }, [client]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    const category = params.get('category');
    const isVoice = params.get('isVoice')
    setFormData({
      channelType: isVoice? 'voice' : 'text',
      channelName: '',
      category: category ?? '',
      users: [],
    })
  }, [setFormData, params]);


  useEffect(() => {
    if (isOpen && dialogRef.current) {
      dialogRef.current.showModal();
    } else if (dialogRef.current) {
      dialogRef.current.close();
    }
  }, [isOpen]);

  return (
    <dialog className='absolute z-10 space-y-2 rounded-xl' ref={dialogRef}>
      <div className="bg-gray-600 w-full flex items-center justify-between py-8 px-6">
        <h2 className="text-3xl font-semibold text-slate-100">Create Channel</h2>
        <button onClick={onClose}>
          <CloseIcon />
        </button>
      </div>
      <form method="dialog" className='flex flex-col space-y-4 px-6'>
        <div className="space-y-4">
        <h3 className = 'labelTitle'>Voice or Text Channel?</h3>
        <div className="w-full flex space-x-4 items-center bg-gray-700 px-4 py-2 rounded-md">
          <label htmlFor="text" className="flex flex-1 items-center space-x-6">
            <span className="text-xl text-gray-100">#</span>
            <div><p className="text-lg text-gray-100 font-semibold">Text Channel</p>
            <p className="text-gray-100">Send Messages</p>
            </div>
          </label>
          <input type="radio" id="text" name="channelType" value="text" checked={formData.channelType === 'text'} onChange={() => setFormData({...formData, channelType: 'text'})}/>
        </div>
        <div className="w-full flex space-x-4 items-center bg-gray-800 px-4 py-2 rounded-md">
          <label htmlFor="voice" className="flex flex-1 items-center space-x-4"><Speaker className="text-gray-300 w-6 h-6"/>
          <div><p className="text-lg text-gray-100 font-semibold">Voice Channel</p>
            <p className="text-gray-100">Audio and Video Call</p>
            </div>
            </label>
            <input type="radio" id="voice" name="channelType" value="voice" checked={formData.channelType === 'voice'} onChange={() => setFormData({...formData, channelType: 'voice'})}/>
        </div>
        </div>
        <label className="labelTitle" htmlFor="channelName">Channel Name</label>
        <div className="flex items-center bg-gray-500 rounded">
          <span className="text-2xl p-2 text-gray-300">#</span>
          <input
            type="text"
            id="channelName"
            name="channelName"
            value={formData.channelName}
            onChange={(e) =>
              setFormData({ ...formData, channelName: e.target.value })
            }
            required
          />
        </div>
        <label className="labelTitle" htmlFor="category">Category</label>
        <div className='flex items-center bg-gray-500 rounded'>
          <span className='text-2xl p-2 text-gray-300'>#</span>
          <input
            type="text"
            id="category"
            name="category"
            value={formData.category}
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
            required
          />
        </div>
        <h2 className="mb-2 labelTitle">Add Users</h2>
        <div className="max-h-64 overflow-y-scroll">
          {users.map((user) => (
            <UserRow key={user.id} user={user} userChanged={userChanged} />
          ))}
        </div>
      </form>
      <div className="flex space-x-4 items-center justify-end p-4 bg-gray-600">
        <button
          type="submit"
          disabled={buttonDisabled()}
          className={`bg-indigo-600 rounded py-2 px-4 text-white font-bold uppercase 
            ${buttonDisabled() ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={createClicked}
        >
          Create Channel
        </button>
      </div>
    </dialog>
  );

  function buttonDisabled(): boolean {
    return (
      !formData.channelName || !formData.category ||
      formData.users.length < 1
    );
  }

  function createClicked() {
    if(formData.channelType === 'text'){
      console.log("aaa")
      console.log(JSON.stringify(formData))
      createChannel(
          client,
          formData.channelName,
          formData.category,
          formData.users.map((user) => user.id)
      )
    }
    else if(formData.channelType === 'voice'){
      console.log("aaa")
      createCall(
          videoClient,
          server,
          formData.category,
          formData.users.map((user) => user.id)
      )}
    setFormData(initialState);
    onClose();
  }

  function userChanged(user: UserObject, checked: boolean) {
    if (checked) {
      setFormData({
        ...formData,
        users: [...formData.users, user],
      });
    } else {
      setFormData({
        ...formData,
        users: formData.users.filter((thisUser) => thisUser.id !== user.id),
      });
    }
  }
}