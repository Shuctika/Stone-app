# Answers

- **Name:Shuctika Sarkar**
- **Email: shucsarkar@gmail.com** (the one you applied with):
- **Phone : 8585040975** (optional):

A few sentences each is plenty.

## 1. What did you need to research, and how did you do it?
        I researched how countertop fabrication shops calculate quotations based on material area, edge finishing, corner treatments and sink cutouts. I also explored countertop design tools to understand how users configure dimensions, customize features and receive pricing estimates. This helped me design an interactive workspace with transparent, itemized pricing.

Include a link or two.

## 2. How did you decide what to charge for, and how?
        I divided pricing into four categories: material per square foot, premium edges per linear foot, corner treatments per corner and sink cutouts per unit. Wall-facing edges do not incur premium finishing charges. The backend calculates the quotation using an illustrative pricing catalog.

## 3. How did you use AI? Where did it help, and how did you lead it?
        I used AI to assist with research, architecture discussions, debugging and identifying edge cases. I guided the implementation decisions, focusing on reusable components, SVG-based drawing, centralized state management and maintainable code.

## 4. What would you ask an industry expert to check or improve this?
        I would validate material rates, fabrication charges, sink clearances, corner pricing, material wastage and installation costs. I would also ask shop employees to evaluate the usability of the design workflow.

## 5. What did you leave out, and what would you work on next?
        I intentionally prioritized rectangle, L-shaped and U-shaped countertops with interactive resizing and customization. Given the time constraint, I excluded freehand drawing, non-90-degree angles, slab optimization and seam placement. These would be my next improvements, alongside configurable pricing and rotate the sink placement accordingly.

## How to run it
        Install Docker Desktop (the only requirement; .NET and Node run inside the containers)
        Unzip the project
        Open a terminal in the unzipped folder, the one containing docker-compose.yml
        Make sure Docker Desktop is running
        Run docker compose up --build
        Wait a few minutes for the first build 
        Open http://localhost:5173 in a browser
        Ports 5173 and 5080 must be free

The exact steps from a fresh unzip, and anything we need to install.

## What we should know to evaluate it
        The application uses a responsive three-panel workspace for configuration, interactive drawing and live pricing. I separated rendering components, geometry utilities and interaction logic using custom hooks. Designs can be saved and reopened, while pricing is calculated dynamically by the backend.

What to try first, features we might miss, and known problems.

## Screenshots

### First view after opening a job

![First Visual](./image.png)

### Configuration Panel

![Configuration Panel 1](./image-1.png)

![Configuration Panel 2](./image-2.png)

### Pricing Panel

![Pricing Panel](./image-3.png)

### Overall Application View

![Overall View](./image-4.png)

Add 2–3 to your project and list them here.
