import { Link } from 'react-router'
import { ArrowLeft, AlertTriangle } from 'lucide-react'

type Props = {
    message: string
    backTo?: string
    backLabel?: string
}

export default function ErrorMessage({ message, backTo = '/', backLabel = 'Back to home' }: Props) {
    return (
        <div className="error-box" role="alert">
            <AlertTriangle size={40} />
            <p>{message}</p>
            <Link to={backTo} className="btn btn-outline"><ArrowLeft size={16} /> {backLabel}</Link>
        </div>
    )
}