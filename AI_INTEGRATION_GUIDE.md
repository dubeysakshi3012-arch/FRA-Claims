# 🤖 AI Integration Guide for FRA Atlas

## Overview
The FRA Atlas system includes comprehensive AI integration for document processing, asset detection, land classification, and intelligent insights generation.

## 🚀 Getting Started

### 1. **AI Services Available**

#### **Computer Vision Service**
- **Purpose**: Analyze satellite imagery and detect land use changes
- **Features**:
  - Asset detection from satellite images
  - Land use classification
  - Change detection over time
  - Quality assessment of imagery

#### **OCR Service**
- **Purpose**: Extract text from scanned FRA documents
- **Features**:
  - Text extraction from PDFs and images
  - Entity recognition (village names, claimant names, etc.)
  - Confidence scoring
  - Batch processing

#### **NLP Service**
- **Purpose**: Analyze text content and extract meaningful information
- **Features**:
  - Entity extraction
  - Sentiment analysis
  - Text classification
  - Language detection

#### **Land Classification Service**
- **Purpose**: Classify land use and detect changes
- **Features**:
  - Agricultural land detection
  - Forest area classification
  - Water body identification
  - Infrastructure detection

### 2. **Dashboard AI Features**

#### **Real-time Insights**
- **Access**: Click "AI Insights" button on dashboard
- **Features**:
  - Approval rate analysis
  - Claims per village metrics
  - Pending claims alerts
  - Asset coverage analysis
  - System performance monitoring

#### **AI Tools Dialog**
- **Access**: Click "AI Tools" button on dashboard
- **Available Tools**:
  - Computer Vision: Detect assets from satellite imagery
  - Document OCR: Process scanned FRA documents
  - NLP Analysis: Analyze text content
  - Land Classification: Classify land use

### 3. **API Endpoints**

#### **AI Health Check**
```http
GET /api/v1/ai/health
```
Returns status of all AI services and models.

#### **Generate Insights**
```http
GET /api/v1/ai/generate/insights
```
Generates AI-powered insights for the dashboard.

#### **Process Document**
```http
POST /api/v1/ai/ocr/process
Content-Type: multipart/form-data
Body: document (file)
```
Processes a single document using OCR and NLP.

#### **Detect Assets**
```http
POST /api/v1/ai/detect/assets
Content-Type: application/json
Body: {
  "imagePath": "path/to/satellite/image.jpg",
  "coordinates": {
    "latitude": 12.9716,
    "longitude": 77.5946
  }
}
```
Detects assets from satellite imagery.

#### **Classify Land Use**
```http
POST /api/v1/ai/classify/land-use
Content-Type: application/json
Body: {
  "imageData": "base64_encoded_image",
  "coordinates": {
    "latitude": 12.9716,
    "longitude": 77.5946
  }
}
```
Classifies land use from image data.

### 4. **Using AI Features in the Frontend**

#### **Dashboard Integration**
```typescript
// Fetch AI insights
const fetchAIInsights = async () => {
  try {
    const response = await axios.get('http://localhost:5000/api/v1/ai/generate/insights');
    setStats(prev => ({
      ...prev,
      aiInsights: response.data.data.insights
    }));
  } catch (error) {
    console.error('Error fetching AI insights:', error);
  }
};
```

#### **Document Processing**
```typescript
// Process a document
const processDocument = async (file: File) => {
  const formData = new FormData();
  formData.append('document', file);
  
  try {
    const response = await axios.post('http://localhost:5000/api/v1/ai/ocr/process', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  } catch (error) {
    console.error('Error processing document:', error);
  }
};
```

### 5. **Configuration and Setup**

#### **Environment Variables**
```env
# AI Service Configuration
AI_SERVICE_ENABLED=true
OCR_CONFIDENCE_THRESHOLD=0.7
LAND_CLASSIFICATION_MODEL_PATH=./models/land_classification.pkl
NLP_MODEL_PATH=./models/nlp_model.pkl

# External API Keys (Optional)
GOOGLE_EARTH_ENGINE_KEY=your_key_here
BHUVAN_API_KEY=your_key_here
GOOGLE_MAPS_API_KEY=your_key_here
MAPBOX_ACCESS_TOKEN=your_token_here
```

#### **Model Files**
Place AI model files in the `backend/models/` directory:
- `land_classification.pkl` - Land classification model
- `nlp_model.pkl` - NLP processing model
- `tesseract_data/` - OCR training data

### 6. **AI Workflow Examples**

#### **Document Processing Workflow**
1. Upload document via frontend
2. OCR service extracts text
3. NLP service identifies entities
4. Data is structured and validated
5. Results are stored in database

#### **Asset Detection Workflow**
1. Upload satellite imagery
2. Computer vision analyzes image
3. Land classification identifies areas
4. Assets are detected and categorized
5. Results are mapped and stored

#### **Insights Generation Workflow**
1. Dashboard data is collected
2. AI analyzes patterns and trends
3. Insights are generated with confidence scores
4. Results are displayed in dashboard

### 7. **Troubleshooting**

#### **Common Issues**

**AI Services Not Available**
- Check if models are loaded correctly
- Verify environment variables
- Check service health endpoint

**Low Confidence Scores**
- Ensure image quality is good
- Check if models are properly trained
- Verify input data format

**Processing Errors**
- Check file size limits
- Verify supported file formats
- Check server logs for detailed errors

#### **Debugging Tips**
1. Use the AI health check endpoint
2. Check server logs for detailed error messages
3. Verify model files are present and accessible
4. Test with sample data first

### 8. **Performance Optimization**

#### **Batch Processing**
- Use batch endpoints for multiple documents
- Process files in parallel when possible
- Implement proper error handling

#### **Caching**
- Cache model results when appropriate
- Use Redis for session storage
- Implement proper cache invalidation

#### **Resource Management**
- Monitor memory usage during processing
- Implement proper cleanup after processing
- Use worker queues for heavy processing

### 9. **Security Considerations**

#### **File Upload Security**
- Validate file types and sizes
- Scan uploaded files for malware
- Implement proper access controls

#### **API Security**
- Use authentication for sensitive endpoints
- Implement rate limiting
- Validate input data

#### **Data Privacy**
- Encrypt sensitive data
- Implement proper data retention policies
- Follow GDPR compliance guidelines

### 10. **Monitoring and Analytics**

#### **AI Service Metrics**
- Processing time per request
- Success/failure rates
- Model accuracy scores
- Resource utilization

#### **Dashboard Analytics**
- User interaction with AI features
- Most used AI tools
- Performance metrics
- Error rates

### 11. **Future Enhancements**

#### **Planned Features**
- Real-time satellite imagery analysis
- Advanced ML models for better accuracy
- Integration with more external APIs
- Mobile app AI features

#### **Model Improvements**
- Continuous learning from user feedback
- A/B testing for model performance
- Regular model updates
- Custom model training

## 🎯 Quick Start Checklist

- [ ] Start the backend server
- [ ] Verify AI services are running
- [ ] Test AI health check endpoint
- [ ] Upload a sample document
- [ ] Generate AI insights
- [ ] Test asset detection
- [ ] Verify dashboard integration

## 📞 Support

For technical support or questions about AI integration:
1. Check the server logs
2. Review the API documentation
3. Test with sample data
4. Contact the development team

---

**Note**: This guide covers the basic AI integration features. For advanced usage and customization, refer to the individual service documentation and API specifications.
