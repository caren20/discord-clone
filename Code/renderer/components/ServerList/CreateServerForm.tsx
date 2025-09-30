import { useCallback, useEffect, useRef, useState } from "react"
import CloseIcon from "../Icons";
import { UserObject } from "../../models/UserObject";
import { useChatContext } from "stream-chat-react";
import UserRow from "../UserRow";
import { useDiscordContext } from "../../context/DiscordContext";
import { useStreamVideoClient } from "@stream-io/video-react-sdk";


interface CreateServerFormProps {
  isOpen: boolean;
  onClose: () => void;
}

type FormState = {
    serverName: string;
    serverImage: string;
    users: UserObject[];
}

export default function CreateServerForm({ isOpen, onClose }: CreateServerFormProps): JSX.Element {
  const dialogRef = useRef<HTMLDialogElement>(null);

  //data
  const {client} = useChatContext();
  const {createServer} = useDiscordContext();
  const videoClient = useStreamVideoClient();
  const initialState: FormState = {
    serverName: '',
    serverImage: '',
    users: [],
  };
  const [formData, setFormData] = useState<FormState>(initialState);
  const [users, setUsers] = useState<UserObject[]>([]);

  const loadUsers = useCallback(async () => {
        const response = await client.queryUsers({});
        const users: UserObject[] = response.users
        .filter((user) => user.role !== 'admin' && user.role !== 'owner')
        .map((user) => {
            return{
                id: user.id,
                name: user.name ?? user.id,
                image: user.image as string,
                online : user.online,
                lastOnline: user.last_active,
            }
        })
        if(users) setUsers(users)
  }, [client])
  

  useEffect(() => {
    if (isOpen && dialogRef.current) {
      dialogRef.current.showModal();
    } else if (dialogRef.current) {
      dialogRef.current.close();
    }
  }, [isOpen]);

  useEffect(() => {
    loadUsers()
  },[loadUsers])

  return (
    <dialog className="absolute z-10 space-y-2 rounded-xl" ref={dialogRef}>
      <div className="bg-gray-600 w-full flex items-center justify-between py-8 px-6">
        <h2 className="text-3xl font-semibold text-slate-100">
          Create new server
        </h2>
        <button onClick={onClose}>
          <CloseIcon />
        </button>
      </div>
      <form method="dialog" className=" flex flex-col space-y-2 px-6">
        <label className="labelTitle" htmlFor="serverName">Server Name</label>
        <div className="flex items-center bg-gray-500 rounded">
            <span className="text-2xl p-2 text-gray-300">#</span>
            <input 
                type="text"
                id="serverName"
                name = "serverName"
                value = {formData.serverName}
                onChange={(e) =>
                    setFormData({...formData, serverName: e.target.value })
                }
                required
             />
        </div>
        <label className= "labelTitle" htmlFor="serverImage">
            Image URL
        </label>
        <div className = 'flex items-center bg-gray-500 rounded'>
            <span className = 'text-2xl p-2 text-gray-300'>#</span>
            <input
            type="text" 
            id = "serverImage"
            name = "serverImage"
            value = {formData.serverImage}
            onChange={(e) =>
            setFormData({...formData, serverImage: e.target.value})
            }
            required
            />
        </div>
        <h2 className = "mb-2 labelTitle">Add Users</h2>
        <div className = "max-h-64 overflow-y-scroll">
            {users.map((user) => (
                <UserRow key ={user.id} user = {user} userChanged={userChanged} />
            ))}
        </div>
      </form>
      <div className="flex space-x-4 items-center justify-end p-4 bg-gray-600">
      <button
        type="submit"
        disabled={buttonDisabled()}
        className={`bg-indigo-600 rounded py-2 px-4 text-white font-bold uppercase 
            ${buttonDisabled() ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={createClicked} >
        Create Server
      </button>
      </div>
    </dialog>
  );

  function buttonDisabled(): boolean{
    return(
        !formData.serverName ||
        formData.users.length < 1
    )
  }

  function createClicked(){
    if(!videoClient){
      console.log("error")
      return;
    }

    createServer(
        client,
        videoClient,
        formData.serverName,
        formData.serverImage,
        formData.users.map((user) => user.id)
    )
    setFormData(initialState);
    onClose();
  }

  function userChanged(user:UserObject, checked: boolean) {
    if(checked){
        setFormData({
            ...formData,
            users: [...formData.users, user],
        });
    } else {
        setFormData({
            ...formData,
            users: formData.users.filter((thisUser) => thisUser.id !== user.id),
        })
        }
    }
  }
