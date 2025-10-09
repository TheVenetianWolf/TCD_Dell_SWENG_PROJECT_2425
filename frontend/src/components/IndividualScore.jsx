import '../styles/IndividualScore.css';
import PropTypes from "prop-types";

const IndividualScore = ({score}) => {
    function fill()
    {
        if(score === 0)
        {
            return 0;
        }
        if(score < 0.2)
        {
            return 1;
        }
        if(score < 0.4)
        {
            return 2;
        }
        if(score < 0.6)
        {
            return 3;
        }
        if(score < 0.8)
        {
            return 4;
        }
        return 5;
    };

    const filling = fill();

    return (
        <div>
            <div className ='scoreIndividual'>
                <span className= {`${filling >= 1?'fill':'blank'}`}/>
                <span className={`${filling >= 2?'fill':'blank'}`}/>
                <span className={`${filling >= 3?'fill':'blank'}`}/>
                <span className={`${filling >= 4?'fill':'blank'}`}/>
                <span className={`${filling >= 5?'fill':'blank'}`}/>
            </div>
            <div className='poor-excellent'>
                <span className='poor'>Poor</span>
                <span className='excellent'>Excellent</span>
            </div>
        </div>
    );
}


IndividualScore.propTypes = {
    score: PropTypes.number.isRequired
};

export default IndividualScore;