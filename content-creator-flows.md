
flowchart TD
    A["User Login"] --> B["Dashboard"]
    B --> C["Settings Pages"]
    B --> D["Content Creation Hub"]
    
    %% Settings Flow
    C --> C1["ICP Settings"]
    C --> C2["Product Details"]
    C --> C3["Brand Guidelines"]
    C --> C4["Content Preferences"]
    
    C1 --> C1A["Demographics"]
    C1 --> C1B["Pain Points"]
    C1 --> C1C["Goals #43; Motivations"]
    
    C2 --> C2A["Product Features"]
    C2 --> C2B["Value Propositions"]
    C2 --> C2C["Pricing #43; Packages"]
    
    C3 --> C3A["Brand Voice #43; Tone"]
    C3 --> C3B["Visual Identity"]
    C3 --> C3C["Content Guidelines"]
    
    C4 --> C4A["Platform Preferences"]
    C4 --> C4B["Content Types"]
    C4 --> C4C["Publishing Schedule"]
    
    %% Content Creation Flow
    D --> E["New Content Request"]
    E --> F["Input Content Idea"]
    F --> G["Select Content Type"]
    
    G --> G1["Music Suggestion"]
    G --> G2["Visual Suggestion"]
    G --> G3["Text Post"]
    G --> G4["Video Script"]
    G --> G5["Blog Post"]
    
    G1 --> H["Choose Series/Standalone"]
    G2 --> H
    G3 --> H
    G4 --> H
    G5 --> H
    
    H --> H1["Part of Series"]
    H --> H2["Standalone Post"]
    
    H1 --> I["Generate Content with Context"]
    H2 --> I
    
    I --> J["Content Generator LLM"]
    J --> K["Generated Content Output"]
    
    %% Critic Flow
    K --> L["Send to Critic LLM"]
    L --> M["Critic Analysis"]
    M --> N["Generate Score #43; Feedback"]
    
    N --> O["Display Results"]
    O --> O1["Content Preview"]
    O --> O2["Critic Score"]
    O --> O3["Detailed Feedback"]
    O --> O4["Improvement Suggestions"]
    
    %% User Actions
    O --> P{"User Decision"}
    P --> P1["Save Content"]
    P --> P2["Publish Direct"]
    P --> P3["Request Iteration"]
    
    P1 --> Q["Content Library"]
    P2 --> R["Publishing Queue"]
    P3 --> S["Send Notes to Generator"]
    
    S --> T["Regenerate with Feedback"]
    T --> J
    
    %% Additional Features
    Q --> U["Manage Saved Content"]
    R --> V["Schedule Publishing"]
    B --> W["Analytics Dashboard"]
    B --> X["Content History"]
