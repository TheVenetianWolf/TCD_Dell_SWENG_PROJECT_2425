 
import { useEffect, useState, useRef } from "react";
import './App.css';
import Image from 'react-bootstrap/Image';
import DellLogo from "./assets/dell-technologies-logo.svg";
import FeatureList from "./components/List";
import ConfidenceScore from "./components/Score";
import AuthService from "./AuthService";
import { Loading } from "./components/Loading";
import SentimentWheel from "./components/SentimentWheel";
import InfoButton from "./components/InfoButton";
import SustainabilityTabs from "./components/Tabs";

function App() {
  const [activeTab, setActiveTab] = useState({ url: "", title: "" });
  const [product, setProduct] = useState(
    {
      name: "", 
      id: "", 
      sentimentScore: 0, 
      confidenceLevel: 0, 
      positiveFeatures: [],
      negativeFeatures: [],
      neutralFeatures: [],
      sustainabilityScores: {},
      noReviews: false
    });
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [productFound, setProductFound] = useState(false);
  const [productInfo, setProductInfo] = useState({});
  const [timeoutReached, setTimeoutReached] = useState(false);
  const timeoutId = useRef(null);
  const hasFetched = useRef(false);

  const extractProductInfo = (url) => {
    try {
      setProductFound(false);
      setLoading(true);
      setLoadingData(true);
      
      const urlObj = new URL(url);
      const pathSegments = urlObj.pathname.split('/').filter(Boolean);
      const index = pathSegments.findIndex(seg => seg === "apd" || seg === "spd");
  
      if (index > 0) {
        setProductFound(true);
        let productNameSegment = pathSegments[index - 1];
        let realProductName = productNameSegment === "pdp" ? pathSegments[index + 1] : productNameSegment;
  
        let finalProductName = realProductName.replace(/-/g, ' ').toUpperCase();
        let productId = pathSegments[index + 1];
        let productCode = pathSegments[index + 2];
  
        setLoading(false);
        return { name: finalProductName, id: productId, code: productCode };  // Return extracted product info
      }
      return null;
    } catch (error) {
      console.error("Invalid URL:", error);
      return null;
    }
  };
  
  // Call the backend to get scores and features
  const fetchProductInfo = async () => {
    try {
      const response = await AuthService.getProductInfo(product.id, product.code, productInfo.params);
      console.log("API Response:", response);
      
      const features = response.data.features;
      const sentiment = response.data.sentiment_score;
      const confidence = response.data.confidence_level;
      const sustainabilityScores = response.data.sustainability_scores;
      
      // Set sustainability scores independently of review data
      setProduct(prev => ({
        ...prev,
        sustainabilityScores
      }));
      
      // Handle case: no reviews
      if (sentiment === 0 && confidence === 0 && Object.keys(features || {}).length === 0) {
        setProduct(prev => ({
          ...prev,
          noReviews: true
        }));
        setLoading(false);
        setLoadingData(false);
        return;
      }
      
      // Process features and sentiment
      const featureArray = Object.keys(features).map(feature => ({
        feature,
        score: features[feature].score,
        review_count: features[feature].review_count,
      }));
      
      // Classify
      const posFeatures = featureArray
        .filter(f => f.score > 0.5)
        .sort((a, b) => b.review_count - a.review_count)
        .slice(0, 5);
      const neutFeatures = featureArray
        .filter(f => f.score >= 0.2 && f.score <= 0.5)
        .sort((a, b) => b.review_count - a.review_count)
        .slice(0, 5);
      const negFeatures = featureArray
        .filter(f => f.score < 0.2)
        .sort((a, b) => b.review_count - a.review_count)
        .slice(0, 5);
      
      // Set sentiment & features
      setProduct(prevProduct => ({
        ...prevProduct,
        sentimentScore: sentiment,
        confidenceLevel: confidence,
        positiveFeatures: posFeatures.map(f => f.feature),
        negativeFeatures: negFeatures.map(f => f.feature),
        neutralFeatures: neutFeatures.map(f => f.feature)
      }));
      
      setLoadingData(false);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const resetProductState = () => {
    setProduct({       
      name: "", 
      id: "", 
      sentimentScore: 0, 
      confidenceLevel: 0, 
      positiveFeatures: [],
      negativeFeatures: [],
      neutralFeatures: [],
      sustainabilityScores: {}
    });
    setLoadingData(false);
    setProductFound(false);
    setTimeoutReached(false);
  };

  // Setup listeners (runs once)
  useEffect(() => {
    // Tab change listener
    const handleTabChange = () => {
      resetProductState();
    };

    chrome.tabs?.onActivated.addListener(handleTabChange);
    return () => {
      chrome.tabs?.onActivated.removeListener(handleTabChange);
    };
  }, []);

  // Handle active tab changes (runs when activeTab.url changes)
  useEffect(() => {
    const requestActiveTab = () => {
      chrome.tabs?.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length > 0 && tabs[0].url !== activeTab.url) {
          setActiveTab({ url: tabs[0].url, title: tabs[0].title });
        }
      });
    };

    const messageListener = (message) => {
      if (message.type === "ACTIVE_TAB_UPDATE" && message.url !== activeTab.url) {
        setActiveTab({ url: message.url, title: message.title });
      }
      else if (message.type === "setProductInfo") {
        setProductInfo(message);
      }
    };

    chrome.runtime.onMessage.addListener(messageListener);
    requestActiveTab();
    chrome.runtime.sendMessage({ type: "getProductInfo" });

    return () => {
      chrome.runtime?.onMessage?.removeListener(messageListener);
    };
  }, [activeTab.url]);

  // Handle product extraction and data fetching (runs when activeTab.url or productInfo.params changes)
  useEffect(() => {
    if (!activeTab.url) return;

    // Reset state when URL changes
    resetProductState();
    setLoading(true);
    setLoadingData(true);
    setProductFound(false);
    hasFetched.current = false;

    const extractedProduct = extractProductInfo(activeTab.url);
    if (extractedProduct) {
      setProduct(prev => ({
        ...prev,
        ...extractedProduct
      }));
      setProductFound(true);
    }
  }, [activeTab.url]);

  // Fetch product data when we have all required info
  useEffect(() => {
    console.log("Sending request to the backend with params: ", product.id, productInfo.params)
    if (!hasFetched.current && product.id && productInfo.params) {
      hasFetched.current = true;
      fetchProductInfo();
      clearTimeout(timeoutId.current);
    }
  }, [product.id, productInfo.params]);

  useEffect(() => {
    // Clear timeout if params are already available
    if (productInfo.params && !timeoutReached) {
      clearTimeout(timeoutId.current);
    }

    timeoutId.current = setTimeout(() => {
      setTimeoutReached(true);
    }, 40000);
  
    // Check if params are available, if not, prompt user to reload
    if (!productInfo.params && !timeoutReached) {
      setLoading(false);
      setLoadingData(false);
    }
  
    return () => {
      clearTimeout(timeoutId.current);// Clean up timeout on effect cleanup
    };
  }, [productInfo.params, timeoutReached]);

  return (
    <div className="app-container">
      <header>
        <Image id ="dellLogo" src = {DellLogo} className="logo"/>
      </header>
      {loading ? <><Loading text={productFound?"Analysing Product" :"Select a Product"} speed={productFound?-2:-5}/> </>: 
      <>
      <h1>
        {product.name || "No product detected"}
      </h1>
      {!loadingData && product.noReviews && (
        <div style= {{ fontSize: '18px'}}>Not enough reviews to calculate a score.</div>
      )}
      {!loadingData && !product.noReviews && (
        <div className="sentiment-components">
          <div className="wheel-with-text">
            <div className="wheel-container">
              <SentimentWheel percentage={Math.round(product.sentimentScore)} />
              <div className="info-button-wrapper">
                <InfoButton informationText="This score is calculated by performing a sentiment analysis of the reviews left by users using Azure AI by Microsoft."/>
              </div>
            </div>
            <strong>Users that believe this product is satisfactory.</strong>
          </div>

          <ConfidenceScore Score={product.confidenceLevel} className='confidence-score' />
          <div className='features-box'>
              <FeatureList likedFeatures={product.positiveFeatures} neutralFeatures={product.neutralFeatures} dislikedFeatures={product.negativeFeatures} />
          </div> 
          </div>
      )}
      {!loadingData && (
          <SustainabilityTabs overallScore={product.sustainabilityScores.percentile} tdp={product.sustainabilityScores.tdp} energyPoints={product.sustainabilityScores.energyPoints} performancePoints={product.sustainabilityScores.performancePoints}/>
      )}
      {loadingData && (
        <h3>Calculating the score...</h3>
      )}
      {loadingData && timeoutReached && (
          <div className="alert">
            <h3>It seems like the data is taking longer than expected. Please reload the page.</h3>
          </div>
      )}
      </> }
    </div>
  );
}

export default App;