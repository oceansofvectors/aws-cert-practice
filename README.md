# AWS SAA Practice Test Generator

An AI-powered React application that generates personalized practice tests for the AWS Certified Solutions Architect - Associate (SAA-C03) certification exam.

## Features

- **AI-Generated Questions**: Uses OpenAI GPT-4o-mini to create realistic, scenario-based questions
- **Domain Coverage**: Covers all 4 AWS SAA-C03 certification domains with proper weighting
- **Customizable Difficulty**: Choose from beginner, intermediate, or advanced difficulty levels
- **Interactive Quiz Interface**: Modern, responsive UI with timer, progress tracking, and question flagging
- **Detailed Analytics**: Comprehensive performance analysis by domain and subdomain
- **Realistic Exam Experience**: 90 seconds per question timer and certification-style questions

## Tech Stack

- **Frontend**: React 18 with Vite
- **Styling**: Tailwind CSS with custom AWS-themed colors
- **AI Integration**: OpenAI API (GPT-4o-mini)
- **Icons**: Lucide React
- **Build Tool**: Vite with Hot Module Replacement

## Prerequisites

- Node.js 16+ 
- npm or yarn
- OpenAI API key (you'll need to provide this when using the app)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd aws-cert-practice
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

The application will open at `http://localhost:3000` with hot reloading enabled.

## Available Scripts

- `npm run dev` - Start development server (Vite)
- `npm run build` - Build for production 
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint for code quality

## Project Structure

```
src/
├── components/          # React components
│   ├── Header.jsx      # App header with navigation
│   ├── Quiz.jsx        # Main quiz interface
│   ├── QuizSetup.jsx   # Configuration and setup
│   └── Results.jsx     # Results and analytics
├── constants/
│   └── awsDomains.js   # AWS SAA-C03 domain definitions
├── services/
│   └── openaiService.js # OpenAI API integration
├── App.jsx             # Main app component
├── main.jsx           # App entry point
└── index.css          # Tailwind CSS styles
```

## Configuration

### AWS SAA-C03 Domains

The application covers all 4 certification domains with official weightings:

1. **Design Resilient Architectures** (30%)
   - Multi-tier architecture solutions
   - High availability and fault tolerance
   - Decoupling mechanisms
   - Resilient storage

2. **Design High-Performing Architectures** (28%)
   - Elastic and scalable compute
   - High-performing storage
   - High-performing networking
   - High-performing databases

3. **Design Secure Applications and Architectures** (24%)
   - Secure access to AWS resources
   - Secure application tiers
   - Data security options

4. **Design Cost-Optimized Architectures** (18%)
   - Cost-effective storage
   - Cost-effective compute and databases
   - Cost-optimized networking

### Quiz Settings

- **Question Count**: 1-200 questions (default: 100)
- **Difficulty Levels**: 
  - Beginner: Basic concepts and fundamental services
  - Intermediate: Practical application and best practices
  - Advanced: Complex scenarios and architectural decisions
- **Timer**: 90 seconds per question (matches exam timing)

## Using the Application

1. **Setup**: Enter your OpenAI API key and configure quiz settings
2. **Domain Selection**: Choose which certification domains to include
3. **Generate**: AI creates personalized questions based on your selections
4. **Take Quiz**: Answer questions with timer, navigation, and flagging features
5. **Review Results**: Analyze performance by domain with detailed explanations

## API Integration

The app uses OpenAI's GPT-4o-mini model to generate questions. Key features:

- **Prompt Engineering**: Sophisticated prompts ensure realistic, exam-quality questions
- **JSON Response Handling**: Robust parsing with error handling and retry logic
- **Question Metadata**: Each question includes domain, subdomain, and explanation
- **Shuffling**: Questions are randomized for varied practice sessions

## Development Notes

### State Management
- Uses React's built-in `useState` for component state
- Application state flows down through props
- No external state management library required

### Styling
- Tailwind CSS with custom AWS brand colors (`aws-blue`, `aws-orange`)
- Responsive design with mobile-first approach
- Custom component classes in `index.css`

### OpenAI Service
- Browser-compatible OpenAI client with `dangerouslyAllowBrowser: true`
- Comprehensive error handling and JSON parsing
- Configurable model and parameters

### Quiz Features
- Real-time timer with visual countdown
- Question flagging for review
- Progress tracking and navigation
- Answer persistence during quiz session

## Security Considerations

- OpenAI API key is handled client-side only (not stored)
- No backend authentication required
- API key validation on service initialization

## Troubleshooting

### Common Issues

1. **OpenAI API Errors**
   - Verify API key is valid and has credits
   - Check network connectivity
   - Ensure API key has GPT-4 access

2. **JSON Parsing Errors**
   - Usually indicates API response formatting issues
   - The service includes robust cleanup logic
   - Try regenerating questions if persistent

3. **Build Issues**
   - Ensure Node.js version compatibility
   - Clear `node_modules` and reinstall if needed
   - Check for conflicting global packages

### Environment Variables (Optional)

While the app prompts for API keys, you can set defaults:

```bash
# .env.local (not committed to git)
VITE_OPENAI_API_KEY=your_key_here
```

## Contributing

1. Follow existing code style and patterns
2. Use meaningful commit messages
3. Test all quiz flows before submitting
4. Ensure responsive design works on mobile
5. Validate OpenAI integration thoroughly

## Performance Optimization

- Questions are generated in batches by domain
- Images and large assets are optimized
- Vite provides efficient bundling and tree-shaking
- React components use efficient re-rendering patterns

## License

MIT License - See LICENSE file for details

---

**Note**: This application requires an OpenAI API key which incurs costs based on usage. Monitor your API usage through the OpenAI dashboard.