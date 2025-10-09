import '../styles/Score.css';
import PropTypes from "prop-types";

const ConfidenceScore = ({ Score }) => {
    return (
        <div className='fullBlock'>
            <span className='score' data-testid='confidence-score'>
                {Score}%
            </span>
            <span className='text' data-testid='confidence-text'><b>Confidence Level</b>&nbsp;&nbsp;(based on review volume)</span>
        </div>

    );
}

ConfidenceScore.propTypes = {
    Score: PropTypes.number.isRequired,
};

export default ConfidenceScore;