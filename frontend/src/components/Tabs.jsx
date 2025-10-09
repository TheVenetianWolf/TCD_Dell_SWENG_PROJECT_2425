import { useState } from 'react';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import SustainabilityScore	 from './SustainabilityScore';
import IndividualScore from './IndividualScore';
import InfoButton from './InfoButton';

import '../styles/Tabs.css';

const SustainabilityTabs =({overallScore, tdp, energyPoints, performancePoints}) =>{
  const [key, setKey] = useState('one');
  let displayScores = true;

  if (overallScore == 0 || tdp == 0 || energyPoints == 0 || performancePoints == 0){
    displayScores = false;
  }
  
  return (
    <div className ="tabsParentElement">
      <div className="tabsTitle">Sustainability Performance</div>
      { !displayScores && (
        <div className="no-scores">
          Unfortunately there isn&#39;t enough information to display the sustainability performance of this product. 
        </div>)
      }
      {
        (displayScores && <Container>
          <Row>
            <div className="tabs">
              <div className={`tab ${key === 'one' ? 'active' : ''}`} onClick={() => setKey('one')}>
                Rating
              </div>
              <div className={`tab ${key === 'two' ? 'active' : ''}`} onClick={() => setKey('two')}>
                All Scores
              </div>
            </div>
            {/* the contents of the tabs is below */}
            <div className="tab-content">
              {key === 'one' && <div className='first-score'>
                <SustainabilityScore score ={overallScore}/>
                <div className='fyi-box'>
                <p className='fyi'>This product has a sustainability score that ranks higher than {overallScore}% of other CPUs. The higher the score, the more efficient the product and the more environmentally friendly it is.</p>
                </div>
                </div>}
  
              {key === 'two' && <div>
                
                <div className='tdp'>
                  <div className={`infoButton ${'one'}`}>
                    <InfoButton informationText="The TDP score indicates how many Watts of power the CPU can generate and cool efficiently. The lower the Watts, the higher the score."/>
                  </div>
                  <div>
                    Thermal Design Power
                  </div>
                  <IndividualScore score ={tdp}/>
                </div>
                <div className='energyBenchmark'>
                <div className={`infoButton ${'two'}`}>
                    <InfoButton informationText="The Geekbench 5 Multi-Core benchmark is a measure of how efficiently energy is used within a CPU, the more efficient, the better."/>
                  </div>
                  <div>
                    Energy Consumption Benchmark
                  </div>
                  <IndividualScore score = {energyPoints}/>
                </div>
                <div className='performancePoints'>
                <div className={`infoButton ${'three'}`}>
                    <InfoButton informationText="The performance score measures how well a CPU runs, by measuring the number of tasks performed in a certain period of time. This number is obtained by dividing the benchmark points by the TDP (watts)."/>
                  </div>
                  <div>
                    Performance Points
                  </div>
                  <IndividualScore score = {performancePoints}/>
                </div>
                </div>}
            </div>
          </Row>
        </Container>)
      }
      </div> 
  );
}

export default SustainabilityTabs;