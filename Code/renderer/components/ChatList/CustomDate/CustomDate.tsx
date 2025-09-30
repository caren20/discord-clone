import { DateSeparatorProps } from "stream-chat-react";

export default function CustomDate(
    props: DateSeparatorProps
): JSX.Element{
    const{date} = props;

    function formatDate(date: Date): string{
        return `${date.toLocaleDateString('en-US', {dateStyle: 'long'})}`
    }

    return(
        <div className="relative flex items-center justify-center my-6">
            <span className="absolute left-auto right-auto text-xs font-semibold text-gray-100 bg-slate-800 px-2"></span>
            {formatDate(date)}
        </div>
    );
}