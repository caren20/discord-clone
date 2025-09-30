import { Bell, Gear, LeaveServer, Pen, PersonAdd, PlusIcon, Shield } from "../../Icons";

  
  export type ListRowElement = {
    name: string;
    icon: JSX.Element;
    bottomBorder?: boolean;
    purple?: boolean;
    red?: boolean;
    reverseOrder?: boolean;
    action?: string;
  };
  
  export const menu: ListRowElement[] = [
    {name: 'Invite People', icon: <PersonAdd />,bottomBorder: false,purple: true},
    { name: 'Server Settings', icon: <Gear />, bottomBorder: false },
    { name: 'Create Channel', icon: <PlusIcon />, bottomBorder: false },
    { name: 'Notification Settings', icon: <Bell />, bottomBorder: false },
    { name: 'Privacy Settings', icon: <Shield />, bottomBorder: true },
    { name: 'Edit Server Profile', icon: <Pen />, bottomBorder: false },
    {
      name: 'Leave Server',
      action: 'leaveServer',
      icon: <LeaveServer />,
      bottomBorder: false,
      red: true,
    },
  ];