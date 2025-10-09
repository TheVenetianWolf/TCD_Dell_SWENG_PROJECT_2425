import Image from 'react-bootstrap/Image';
import PropTypes from "prop-types";
import UpArrow from "../assets/arrow-up.svg";
import DownArrow from "../assets/arrow-down.svg";

import '../styles/List.css';

const FeatureList = ({ likedFeatures, neutralFeatures, dislikedFeatures}) => {
    return(
        <div className='features'>
            <div className="featuresTitle">Customer Feedback by Feature</div>
            {likedFeatures.map((LikedFeature, index) => (
                <span key={index} className='likedFeature' data-testid={`liked-feature-${index}`}>
                    <Image className = 'icon' src={UpArrow} alt = 'check icon'/>{LikedFeature}
                </span>
            ))}
            {neutralFeatures.map((NeutralFeature, index) => (
                <span key={index} className='neutralFeature' data-testid={`neutral-feature-${index}`}>
                    {/* <Image className = 'icon' src={RightArrow} alt = 'line in circle icon'/>*/}{NeutralFeature}
                </span>
            ))}
            {dislikedFeatures.map((DislikedFeature, index) => (
                <span key={index} className='dislikedFeature' data-testid={`disliked-feature-${index}`}>
                    <Image className='icon' src={DownArrow} alt='cross icon' />{DislikedFeature}
                </span>
            ))}
        </div>
    );
}

FeatureList.propTypes = {
    likedFeatures: PropTypes.arrayOf(PropTypes.string).isRequired,
    dislikedFeatures: PropTypes.arrayOf(PropTypes.string).isRequired,
};

export default FeatureList;