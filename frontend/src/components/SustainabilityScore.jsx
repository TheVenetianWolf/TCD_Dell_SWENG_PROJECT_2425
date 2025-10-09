import '../styles/SustainabilityScore.css';
import PropTypes from "prop-types";

const SustainabilityScore = ({score}) => {
    function currentScore()
    {
        if(score < 20)
        {
            return 'E';
        }
        if(score < 40)
        {
            return 'D';
        }
        if(score < 60)
        {
            return 'C';
        }
        if(score < 80)
        {
            return 'B';
        }
        return 'A';
    };

    const currentLetter = currentScore();

    return (
        <div className='scoreSustainable'>
            <span className= {`A ${currentLetter==='A'?'currentScore':'notScore'}`}>
                A
            </span>
            <span className={`B ${currentLetter==='B'?'currentScore':'notScore'}`}>
                B
            </span>
            <span className={`C ${currentLetter==='C'?'currentScore':'notScore'}`}>
                C
            </span>
            <span className={`D ${currentLetter==='D'?'currentScore':'notScore'}`}>
                D
            </span>
            <span className={`E ${currentLetter==='E'?'currentScore':'notScore'}`}>
                E
            </span>
        </div>
    );
}

SustainabilityScore.propTypes = {
    score: PropTypes.number.isRequired
};

export default SustainabilityScore;