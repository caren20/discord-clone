import { ListRowElement } from "./menu";


export default function MenuRow({
  name,
  icon,
  bottomBorder = true,
  purple = false,
  red = false,
  reverseOrder = false,
}: ListRowElement): JSX.Element {
  return (
    <>
      <p
        className={`flex ${
          reverseOrder ? 'flex-row-reverse' : ''
        } justify-between items-center p-2 cursor-pointer text-gray-300
        } ${red ? 'text-red-500' : ''} rounded-md hover:bg-indigo-600 ${
          red ? 'hover:bg-red-500' : ''
        } hover:text-white hover: bg-discord transition-colors ease-in-out duration-200`}
      >
        <span className='text-sm font-medium'>{name}</span>
        {icon}
      </p>
      {bottomBorder && <div className='my-1 mx-2 h-px bg-gray-300' />}
    </>
  );
}
