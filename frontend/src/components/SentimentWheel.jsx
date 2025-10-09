import { CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import '../styles/Wheel.css';

const SentimentWheel = ({percentage}) => {
    return (
        <div className="wheel" data-testid='sentimental-wheel'>
            <CircularProgressbar value={percentage} text={`${percentage}%`}/>
        </div>
    );
}
export default SentimentWheel;