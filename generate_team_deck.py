import sys
import os
import pptx
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

def create_team_deck():
    prs = pptx.Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    NAVY_DARK = RGBColor(15, 23, 42)      # #0F172A
    NAVY_LIGHT = RGBColor(30, 41, 59)     # #1E293B
    BG_LIGHT = RGBColor(248, 250, 252)    # #F8FAFC
    CARD_BG = RGBColor(255, 255, 255)     # #FFFFFF
    CARD_BORDER = RGBColor(226, 232, 240) # #E2E8F0
    EMERALD = RGBColor(16, 185, 129)      # #10B981
    TEAL = RGBColor(13, 148, 136)         # #0D9488
    BLUE = RGBColor(37, 99, 235)          # #2563EB
    INDIGO = RGBColor(79, 70, 229)        # #4F46E5
    AMBER = RGBColor(217, 119, 6)         # #D97706
    PURPLE = RGBColor(147, 51, 234)       # #9333EA
    TEXT_DARK = RGBColor(15, 23, 42)      # #0F172A
    TEXT_MUTED = RGBColor(100, 116, 139)  # #64748B
    WHITE = RGBColor(255, 255, 255)

    def add_bg(slide, color):
        shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
        shape.fill.solid()
        shape.fill.fore_color.rgb = color
        shape.line.fill.background()
        return shape

    def add_header(slide, tag, title, subtitle=""):
        tb = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.733), Inches(1.15))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0

        p0 = tf.paragraphs[0]
        p0.text = tag.upper()
        p0.font.size = Pt(10)
        p0.font.bold = True
        p0.font.color.rgb = TEAL
        p0.space_after = Pt(2)

        p1 = tf.add_paragraph()
        p1.text = title
        p1.font.size = Pt(22)
        p1.font.bold = True
        p1.font.color.rgb = NAVY_DARK
        p1.space_after = Pt(2)

        if subtitle:
            p2 = tf.add_paragraph()
            p2.text = subtitle
            p2.font.size = Pt(11)
            p2.font.color.rgb = TEXT_MUTED

    def add_card(slide, left, top, width, height, title, items, badge_text=None, accent_color=TEAL, card_bg=CARD_BG, is_dark=False):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        card.fill.solid()
        card.fill.fore_color.rgb = card_bg
        card.line.color.rgb = RGBColor(51, 65, 85) if is_dark else CARD_BORDER
        card.line.width = Pt(1)

        accent = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, left + Inches(0.05), top, width - Inches(0.1), Inches(0.06))
        accent.fill.solid()
        accent.fill.fore_color.rgb = accent_color
        accent.line.fill.background()

        tb = slide.shapes.add_textbox(left + Inches(0.25), top + Inches(0.15), width - Inches(0.5), height - Inches(0.3))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0

        title_color = WHITE if is_dark else NAVY_DARK
        prefix_color = RGBColor(241, 245, 249) if is_dark else NAVY_DARK
        body_color = RGBColor(203, 213, 225) if is_dark else TEXT_DARK

        p0 = tf.paragraphs[0]
        p0.text = title
        p0.font.size = Pt(13)
        p0.font.bold = True
        p0.font.color.rgb = title_color
        p0.space_after = Pt(4)

        if badge_text:
            p_badge = tf.add_paragraph()
            p_badge.text = f"[{badge_text}]"
            p_badge.font.size = Pt(9)
            p_badge.font.bold = True
            p_badge.font.color.rgb = accent_color
            p_badge.space_after = Pt(6)

        for item in items:
            p = tf.add_paragraph()
            p.space_after = Pt(4)
            if isinstance(item, tuple):
                bold_prefix, normal_text = item
                r1 = p.add_run()
                r1.text = "• " + bold_prefix + ": "
                r1.font.bold = True
                r1.font.size = Pt(10)
                r1.font.color.rgb = prefix_color
                r2 = p.add_run()
                r2.text = normal_text
                r2.font.bold = False
                r2.font.size = Pt(10)
                r2.font.color.rgb = body_color
            else:
                r = p.add_run()
                r.text = "• " + str(item)
                r.font.size = Pt(10)
                r.font.color.rgb = body_color

    def add_table_slide(slide, headers, rows, col_widths, left=Inches(0.8), top=Inches(1.6), height=Inches(5.3)):
        num_rows = len(rows) + 1
        num_cols = len(headers)
        table_shape = slide.shapes.add_table(num_rows, num_cols, left, top, sum(col_widths), height)
        table = table_shape.table

        for i, w in enumerate(col_widths):
            table.columns[i].width = w

        for j, h in enumerate(headers):
            cell = table.cell(0, j)
            cell.fill.solid()
            cell.fill.fore_color.rgb = NAVY_DARK
            p = cell.text_frame.paragraphs[0]
            p.text = h
            p.font.bold = True
            p.font.size = Pt(11)
            p.font.color.rgb = WHITE
            p.alignment = PP_ALIGN.LEFT

        for i, row in enumerate(rows):
            for j, val in enumerate(row):
                cell = table.cell(i + 1, j)
                cell.fill.solid()
                cell.fill.fore_color.rgb = WHITE if i % 2 == 0 else RGBColor(241, 245, 249)
                p = cell.text_frame.paragraphs[0]
                p.text = str(val)
                p.font.size = Pt(9.5)
                p.font.color.rgb = TEXT_DARK
                p.alignment = PP_ALIGN.LEFT

    # =========================================================================
    # SLIDE 1: Title Slide (Team Project Orientation)
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    add_bg(s1, NAVY_DARK)

    bar = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.8), Inches(0.15), Inches(3.2))
    bar.fill.solid()
    bar.fill.fore_color.rgb = EMERALD
    bar.line.fill.background()

    tb1 = s1.shapes.add_textbox(Inches(1.2), Inches(1.7), Inches(11.0), Inches(3.4))
    tf1 = tb1.text_frame
    tf1.word_wrap = True

    p = tf1.paragraphs[0]
    p.text = "ServeSphere: Group Project Briefing"
    p.font.size = Pt(36)
    p.font.bold = True
    p.font.color.rgb = WHITE

    p2 = tf1.add_paragraph()
    p2.text = "Where The Project Stands, How It Works & What We Need To Do"
    p2.font.size = Pt(20)
    p2.font.color.rgb = EMERALD
    p2.space_before = Pt(6)

    p3 = tf1.add_paragraph()
    p3.text = "A No-Nonsense Guide for Group Members: Codebase Architecture, File Breakdown & Team Tasks"
    p3.font.size = Pt(13)
    p3.font.color.rgb = RGBColor(148, 163, 184)
    p3.space_before = Pt(12)

    meta_box = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.2), Inches(5.3), Inches(10.8), Inches(1.3))
    meta_box.fill.solid()
    meta_box.fill.fore_color.rgb = NAVY_LIGHT
    meta_box.line.color.rgb = RGBColor(51, 65, 85)
    
    tb_meta = s1.shapes.add_textbox(Inches(1.4), Inches(5.45), Inches(10.4), Inches(1.0))
    tf_meta = tb_meta.text_frame
    tf_meta.word_wrap = True
    p_meta = tf_meta.paragraphs[0]
    p_meta.text = "TEAM AGENDA: 1. Current Project Status | 2. How It Actually Works | 3. Which File Controls What | 4. What WE Need To Do"
    p_meta.font.size = Pt(11)
    p_meta.font.bold = True
    p_meta.font.color.rgb = RGBColor(203, 213, 225)

    p_meta2 = tf_meta.add_paragraph()
    p_meta2.text = "Goal: Ensure every teammate knows the exact codebase, can explain their module in viva, and knows their assigned tasks."
    p_meta2.font.size = Pt(10)
    p_meta2.font.color.rgb = RGBColor(148, 163, 184)
    p_meta2.space_before = Pt(4)

    # =========================================================================
    # SLIDE 2: Where Does Our Project Stand Right Now?
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    add_bg(s2, BG_LIGHT)
    add_header(s2, "Current Status", "Where Does Our Project Stand Right Now?", "Here is the exact state of the project so all group members are on the same page.")

    add_card(s2, Inches(0.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "1. What is 100% Built & Working", [
                 ("Full Working Frontend", "Vite + React 19 app with 19 pages, Tailwind styling, and dark mode."),
                 ("Full Working Backend", "Express 5 API with 8 modular route controllers and JWT security."),
                 ("Connected Database", "Prisma ORM with SQLite database containing real relationships."),
                 ("Zero Compilation Errors", "Both frontend and backend build cleanly with zero TypeScript errors."),
                 ("Seed Demo Data", "Pre-loaded with admin (`admin@servesphere.demo`) and volunteer accounts.")
             ], "ALREADY DONE", EMERALD)

    add_card(s2, Inches(4.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "2. Key Working Features", [
                 ("User Auth (RBAC)", "Register, login with bcrypt password hashing, JWT bearer tokens."),
                 ("Communities", "Join communities with secret keys (`ECO2026`), private community drives."),
                 ("Live Shift Attendance", "1-Click/passcode check-in, live elapsed timer, millisecond checkout."),
                 ("AI Recommendations", "Google Gemini Flash matches volunteer skills to available drives."),
                 ("Digital Certificates", "Requests, admin approval, SVG certificate generator, and QR verification.")
             ], "WORKING MODULES", BLUE)

    add_card(s2, Inches(8.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "3. What Still Needs To Be Done", [
                 ("Team Understanding", "Every teammate needs to know how the project works and what files do what."),
                 ("Task Allocation", "Dividing responsibilities: testing, UI polish, report documentation, viva prep."),
                 ("Project Report / SRS", "Formatting diagrams, schema, and API documentation for college submission."),
                 ("Live Demo Rehearsal", "Rehearsing the step-by-step demo flow so our review goes smoothly.")
             ], "TEAM PRIORITIES", AMBER)

    # =========================================================================
    # SLIDE 3: How The Project Actually Works (The Big Picture)
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    add_bg(s3, BG_LIGHT)
    add_header(s3, "System Mechanics", "How The Project Actually Works (From Front to Back)", "A simple, clear explanation of how the frontend, backend, database, and AI interact.")

    add_card(s3, Inches(0.8), Inches(1.6), Inches(2.75), Inches(5.2),
             "1. Frontend (UI Layer)", [
                 ("Runs On", "http://localhost:5173"),
                 ("Technology", "React 19 + TypeScript + Vite"),
                 ("What It Does", "Renders the web pages, handles buttons and forms, and updates the screen instantly."),
                 ("State Stores", "Zustand stores the login token in localStorage. TanStack Query fetches and caches data.")
             ], "STEP 1: USER CLICKS", BLUE)

    add_card(s3, Inches(3.8), Inches(1.6), Inches(2.75), Inches(5.2),
             "2. Vite Proxy Gateway", [
                 ("Runs On", "Vite dev server config"),
                 ("What It Does", "Whenever frontend calls `/api/*`, Vite automatically forwards the call to backend on port 5000."),
                 ("Why It Matters", "No CORS issues, no hardcoded URLs; frontend talks seamlessly to backend."),
                 ("Token Carrier", "Axios attaches `Authorization: Bearer <token>` to every request automatically.")
             ], "STEP 2: API ROUTING", TEAL)

    add_card(s3, Inches(6.8), Inches(1.6), Inches(2.75), Inches(5.2),
             "3. Backend (API Layer)", [
                 ("Runs On", "http://localhost:5000"),
                 ("Technology", "Node.js + Express 5"),
                 ("What It Does", "Receives the request, verifies JWT token, checks role (Volunteer vs Admin), executes business logic."),
                 ("Security", "Only Admins can approve registrations, edit activities, and issue certificates.")
             ], "STEP 3: BUSINESS LOGIC", INDIGO)

    add_card(s3, Inches(9.8), Inches(1.6), Inches(2.75), Inches(5.2),
             "4. Database & AI", [
                 ("Database", "SQLite (`dev.db`) managed via Prisma ORM."),
                 ("Prisma Client", "Executes type-safe SQL queries (findUnique, create, update, delete)."),
                 ("Gemini AI API", "Backend sends volunteer skills & bio to Gemini 1.5 Flash to get match scores."),
                 ("Failover", "If Gemini is offline, a built-in rule matches top drives with 90%, 85%, 80%.")
             ], "STEP 4: DATA & AI", PURPLE)

    # =========================================================================
    # SLIDE 4: Core Feature 1: Authentication & User Roles
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    add_bg(s4, BG_LIGHT)
    add_header(s4, "Project Feature 1", "Authentication & User Roles (Volunteer vs Admin)", "How login works, how tokens are stored, and what files control it.")

    add_card(s4, Inches(0.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "1. How It Works", [
                 ("Registration", "User enters name, email, password, city, bio. Backend salts and hashes password via bcrypt (10 rounds)."),
                 ("Login", "User enters email/password. Server checks hash and returns a signed 7-day JWT token."),
                 ("Role Storage", "Role (`VOLUNTEER` or `ADMIN`) is embedded directly inside the JWT token and stored in browser."),
                 ("Role Guards", "Volunteers cannot access `/admin/*` pages; backend blocks non-admin requests with 403 Forbidden.")
             ], "LOGIC & FLOW", BLUE)

    add_card(s4, Inches(4.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "2. Files Controlling This", [
                 ("backend/src/routes/auth.ts", "Handles POST /api/auth/register and POST /api/auth/login."),
                 ("backend/src/middleware/auth.ts", "Contains `authenticateToken` and `requireAdmin` functions."),
                 ("frontend/src/store/authStore.ts", "Zustand store saving `{ user, token }` to browser localStorage."),
                 ("frontend/src/pages/auth/*", "LoginPage.tsx, RegisterPage.tsx, and AdminLoginPage.tsx.")
             ], "EXACT CODE FILES", TEAL)

    add_card(s4, Inches(8.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "3. Ready-To-Use Demo Accounts", [
                 ("Admin Account", "Email: admin@servesphere.demo\nPassword: Admin@12345\nRole: ADMIN"),
                 ("Volunteer Account 1", "Email: volunteer@servesphere.demo\nPassword: Volunteer@12345\nName: Alex Rivera"),
                 ("Volunteer Account 2", "Email: priya.sharma@servesphere.demo\nPassword: Volunteer@12345\nName: Priya Sharma"),
                 ("Quick Tip", "AdminLoginPage has a 1-click button to auto-fill admin credentials during reviews!")
             ], "DEMO CREDENTIALS", AMBER)

    # =========================================================================
    # SLIDE 5: Core Feature 2: Communities & Event Privacy
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    add_bg(s5, BG_LIGHT)
    add_header(s5, "Project Feature 2", "Communities, Join Keys & Event Privacy", "How communities work and how private activities are protected from outsiders.")

    add_card(s5, Inches(0.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "1. How It Works", [
                 ("Communities", "Admins or leads create communities (e.g., 'Eco-Action Corps Mumbai', 'Red Cross')."),
                 ("Secret Join Code", "Each community has a secret key (e.g. `ECO2026`). It is hidden from non-members in the API."),
                 ("Entering the Key", "Volunteers enter the key on the Communities page. If it matches, they become active members."),
                 ("Private Drives", "Activities created for a community can ONLY be seen and registered by members of that community!")
             ], "LOGIC & FLOW", TEAL)

    add_card(s5, Inches(4.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "2. Files Controlling This", [
                 ("backend/src/routes/groups.ts", "Lists communities, handles joining via joinCode, leaves community, shows member lists."),
                 ("backend/src/routes/activities.ts", "Filters activities so non-members cannot see or register for private drives."),
                 ("frontend/src/pages/groups/GroupsPage.tsx", "Browse communities, search, and click 'Join with Key' to enter the code."),
                 ("frontend/src/pages/groups/GroupDetailsPage.tsx", "Shows community header, member directory, and exclusive community events.")
             ], "EXACT CODE FILES", INDIGO)

    add_card(s5, Inches(8.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "3. How To Demo This", [
                 ("Step 1", "Show Communities page as Alex Rivera (already in Eco-Action Corps)."),
                 ("Step 2", "Show that Alex CAN see the Eco-Action cleanup drive."),
                 ("Step 3", "Try joining Red Cross with an invalid key -> Show error 'Invalid community join key'."),
                 ("Step 4", "Enter correct key `RED2026` -> Success! Member list updates immediately.")
             ], "DEMO SCRIPT", BLUE)

    # =========================================================================
    # SLIDE 6: Core Feature 3: Live Shift Attendance & Verified Hours
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    add_bg(s6, BG_LIGHT)
    add_header(s6, "Project Feature 3", "Live Shift Tracking, Real-Time Timer & Exact Hours", "How attendance is tracked without tampering and how exact hours are verified.")

    add_card(s6, Inches(0.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "1. How It Works", [
                 ("3 Check-In Modes", "Volunteer can check in with 1-Click button, enter event passcode (`SERVE26`), or scan QR code."),
                 ("Server Timestamp", "Check-in time is recorded on server (`checkInTime = new Date()`), preventing client clock tampering."),
                 ("Live Active Banner", "Frontend polls every 3 seconds. An active shift shows a live glowing timer banner (HH:MM:SS)."),
                 ("Exact Hour Calculation", "On checkout: `(checkOutTime - checkInTime) / 3600000` hours, rounded to 1 decimal place (e.g. 2.4 hrs).")
             ], "LOGIC & FLOW", BLUE)

    add_card(s6, Inches(4.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "2. Files Controlling This", [
                 ("backend/src/routes/attendance.ts", "Handles /checkin, /checkout, /my-active-shift, and admin /bulk-checkout."),
                 ("frontend/src/hooks/useDashboard.ts", "Custom hook that polls active shift every 3 seconds and handles mutations."),
                 ("frontend/src/components/dashboard/ActiveShiftBanner.tsx", "Sticky banner with animated pulse, event location, and live running stopwatch."),
                 ("frontend/src/pages/admin/AdminAttendancePage.tsx", "Admin live roster view showing who is checked in, elapsed time, and bulk checkout.")
             ], "EXACT CODE FILES", TEAL)

    add_card(s6, Inches(8.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "3. How To Demo This", [
                 ("Step 1", "On Volunteer Dashboard, click 'Check In' on any enrolled activity."),
                 ("Step 2", "Point out the live running stopwatch banner that immediately appears at the top of the screen."),
                 ("Step 3", "Refresh the page -> Show that the shift persists and the timer keeps ticking."),
                 ("Step 4", "Click 'Check Out' -> Show toast confirming exact verified hours recorded!")
             ], "DEMO SCRIPT", PURPLE)

    # =========================================================================
    # SLIDE 7: Core Feature 4: AI Recommendations & Official Certificates
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    add_bg(s7, BG_LIGHT)
    add_header(s7, "Project Feature 4", "Gemini AI Recommendations & Digital Certificate Engine", "How AI matches opportunities and how tamper-proof certificates are generated.")

    add_card(s7, Inches(0.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "1. Gemini AI Recommendations", [
                 ("How It Works", "Backend reads volunteer's skills, interests, city, and bio. Sends prompt to Google Gemini 1.5 Flash."),
                 ("AI Response", "Gemini returns top 3 matching drives with a match score (e.g. 95%) and a specific explanation."),
                 ("Offline Fallback", "If Gemini API key is missing or quota is full, server falls back to rule-based matching with 0 downtime!"),
                 ("File", "backend/src/routes/recommendations.ts and frontend/src/components/dashboard/RecommendedActivitiesCard.tsx")
             ], "AI RECOMMENDATION ENGINE", INDIGO)

    add_card(s7, Inches(4.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "2. Digital Certificate Engine", [
                 ("Requesting", "Volunteer finishes drive and clicks 'Request Certificate', adding personal notes/feedback."),
                 ("Admin Issuance", "Admin opens Admin Certificates console, reviews hours, and approves with 1 click."),
                 ("Unique Serial ID", "System generates unique serial: `CERT-2026-XXXXXX`."),
                 ("Dynamic SVG", "Frontend renders a vector certificate with golden seal, signature, and embedded QR code."),
                 ("File", "backend/src/routes/certificates.ts and frontend/src/components/CertificateDocument.tsx")
             ], "CERTIFICATE WORKFLOW", TEAL)

    add_card(s7, Inches(8.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "3. Public QR Verification", [
                 ("Public Portal", "Anyone (colleges, employers, recruiters) can visit `/verify/:certificateId`."),
                 ("Real-Time Check", "Database verifies that the certificate was genuinely issued by ServeSphere."),
                 ("Tamper-Proof", "Displays recipient name, activity title, organization, date, and verified service hours."),
                 ("File", "frontend/src/pages/certificates/PublicVerifyPage.tsx")
             ], "PUBLIC AUDIT", AMBER)

    # =========================================================================
    # SLIDE 8: File Guide for the Team: Backend
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    add_bg(s8, BG_LIGHT)
    add_header(s8, "File-by-File Guide", "Backend Codebase: Which File Does What?", "A practical directory map so every teammate knows exactly where to look.")

    backend_team_files = [
        ["backend/prisma/schema.prisma", "THE DATABASE SCHEMA", "Defines all tables (User, Activity, Group, Participation, Certificate). Edit this if you want to add new database fields."],
        ["backend/src/index.ts", "SERVER STARTUP", "Main Express app. Connects CORS, JSON parser, routes (/api/auth, /api/activities, etc.), and listens on port 5000."],
        ["backend/src/seed.ts", "SAMPLE DATA", "Seeds demo admin, volunteers, chapters, and drives into SQLite. Run `npx prisma db seed` to reset test data."],
        ["backend/src/middleware/auth.ts", "SECURITY GUARDS", "Checks JWT tokens and verifies whether the logged-in user is an ADMIN. Blocks unauthorized users."],
        ["backend/src/routes/auth.ts", "LOGIN & REGISTER", "Handles volunteer sign-up and login. Hashes passwords with bcrypt and signs JWT tokens."],
        ["backend/src/routes/activities.ts", "DRIVES / EVENTS", "Lists activities, creates new activities (Admin), and handles volunteer registration for events."],
        ["backend/src/routes/attendance.ts", "CHECK-IN & HOURS", "Handles 1-click check-in, event passcode check-in, running shift queries, and checkout hour calculation."],
        ["backend/src/routes/certificates.ts", "CERTIFICATES", "Handles volunteer requests, admin issuance, unique serial generation, and public verification."],
        ["backend/src/routes/groups.ts", "COMMUNITIES API", "Lists communities, verifies secret join keys (`ECO2026`), and manages community members."],
        ["backend/src/routes/recommendations.ts", "GEMINI AI ENGINE", "Connects to Google Gemini 1.5 Flash to recommend top activities for each volunteer's profile."]
    ]
    add_table_slide(s8, ["Backend File Path", "Module Nickname", "What It Does & When To Edit It"], backend_team_files, [Inches(3.2), Inches(2.2), Inches(6.333)])

    # =========================================================================
    # SLIDE 9: File Guide for the Team: Frontend
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    add_bg(s9, BG_LIGHT)
    add_header(s9, "File-by-File Guide", "Frontend Codebase: Where Is Each Screen Located?", "A practical screen-to-file map so teammates know which file controls each page.")

    frontend_team_files = [
        ["frontend/src/App.tsx", "MASTER ROUTER", "Configures all URL paths (/dashboard, /activities, /communities, /admin, etc.) and TanStack Query provider."],
        ["frontend/src/utils/api.ts", "AXIOS API BRIDGE", "Connects frontend to backend. Automatically attaches `Bearer <token>` from localStorage to every API call."],
        ["frontend/src/store/authStore.ts", "LOGIN SESSION", "Zustand store that remembers the logged-in user and token. Clears on logout."],
        ["frontend/src/hooks/useDashboard.ts", "DASHBOARD HOOK", "Fetches recommendations, registrations, certificates, and polls the active shift timer every 3s."],
        ["frontend/src/pages/LandingPage.tsx", "HOME / LANDING", "The public home page with animated counters, feature cards, and hero banner."],
        ["frontend/src/pages/volunteer/DashboardPage.tsx", "VOLUNTEER COCKPIT", "Main volunteer dashboard containing the active shift timer, impact stats, and enrolled activities."],
        ["frontend/src/pages/admin/AdminDashboardPage.tsx", "ADMIN DASHBOARD", "Main admin console showing platform metrics (total volunteers, active drives, pending certs)."],
        ["frontend/src/pages/groups/GroupsPage.tsx", "COMMUNITIES DIRECTORY", "Page where volunteers browse communities and enter join keys (`ECO2026`)."],
        ["frontend/src/components/CertificateDocument.tsx", "CERTIFICATE SVG", "Draws the actual official certificate with gold crest, serial number, and embedded QR code."],
        ["frontend/src/pages/certificates/PublicVerifyPage.tsx", "QR VERIFY SCREEN", "The public webpage that opens when someone scans a certificate's QR code to verify it."]
    ]
    add_table_slide(s9, ["Frontend File Path", "Screen / Feature", "What It Controls in the Web App"], frontend_team_files, [Inches(3.4), Inches(2.3), Inches(6.033)])

    # =========================================================================
    # SLIDE 10: Exactly What WE Are Going To Do (Team Action Plan)
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    add_bg(s10, BG_LIGHT)
    add_header(s10, "Team Roadmap", "Exactly What WE Are Going To Do (Task Division)", "Clear, concrete task distribution so every team member has specific deliverables.")

    add_card(s10, Inches(0.8), Inches(1.6), Inches(2.75), Inches(5.2),
             "Member 1: UI & Frontend", [
                 ("Assigned Role", "Frontend Specialist"),
                 ("Key Tasks", ""),
                 ("Custom Imagery", "Add high-res banner images for activities and communities."),
                 ("Responsive Testing", "Test all pages on mobile viewports and tablets."),
                 ("Dark/Light Mode", "Verify contrast and card borders in both themes."),
                 ("Toast Alerts", "Ensure success and error toast notifications look clean.")
             ], "TASK LIST 1", BLUE)

    add_card(s10, Inches(3.8), Inches(1.6), Inches(2.75), Inches(5.2),
             "Member 2: Backend & QA", [
                 ("Assigned Role", "Backend & Database Lead"),
                 ("Key Tasks", ""),
                 ("Postman Collection", "Test all 8 REST endpoints with valid and invalid tokens."),
                 ("Edge Case Testing", "Test wrong community passcodes and duplicate registrations."),
                 ("Prisma Seeding", "Add more diverse local activities and categories."),
                 ("API Validation", "Verify error status codes (400, 401, 403, 404, 500).")
             ], "TASK LIST 2", TEAL)

    add_card(s10, Inches(6.8), Inches(1.6), Inches(2.75), Inches(5.2),
             "Member 3: Documentation", [
                 ("Assigned Role", "Project Report Lead"),
                 ("Key Tasks", ""),
                 ("Project Synopsis", "Write the project background, problem statement, and scope."),
                 ("Architecture Diagrams", "Export the Mermaid system and sequence diagrams from the guide."),
                 ("SRS Document", "Document software requirements, entity models, and API table."),
                 ("Test Cases Table", "Create testing table documenting positive & negative test runs.")
             ], "TASK LIST 3", INDIGO)

    add_card(s10, Inches(9.8), Inches(1.6), Inches(2.75), Inches(5.2),
             "Member 4: Demo & Viva", [
                 ("Assigned Role", "Presentation & Viva Lead"),
                 ("Key Tasks", ""),
                 ("PPT Preparation", "Customize this PPT deck with teammate names and roll numbers."),
                 ("Live Demo Flow", "Rehearse the 7-step demo script (Volunteer check-in to QR verify)."),
                 ("Viva Q&A", "Memorize answers to top questions: SQLite rationale, RBAC, tamper resistance."),
                 ("Time Management", "Ensure the presentation finishes within the 10-15 minute review window.")
             ], "TASK LIST 4", PURPLE)

    # =========================================================================
    # SLIDE 11: How Every Teammate Can Run The Project Locally
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    add_bg(s11, BG_LIGHT)
    add_header(s11, "Setup Guide", "How Any Teammate Can Run The Project in 3 Steps", "Dead simple setup instructions for group members to run the project on their laptops.")

    add_card(s11, Inches(0.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "Step 1: Start Backend (Port 5000)", [
                 ("Open Terminal 1", "Navigate into backend folder:"),
                 ("cd backend", "Move into directory."),
                 ("npm install", "Installs Express, Prisma, bcrypt, JWT, and Gemini AI packages."),
                 ("npx prisma db push", "Ensures SQLite database schema (`dev.db`) is up to date."),
                 ("npm run dev", "Starts backend server. You will see: 'Server running on port 5000'.")
             ], "TERMINAL 1", BLUE)

    add_card(s11, Inches(4.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "Step 2: Start Frontend (Port 5173)", [
                 ("Open Terminal 2", "Navigate into frontend folder:"),
                 ("cd frontend", "Move into directory."),
                 ("npm install", "Installs React 19, Vite, TailwindCSS, Zustand, and TanStack Query."),
                 ("npm run dev", "Starts Vite dev server. You will see: 'Local: http://localhost:5173'."),
                 ("Open Browser", "Visit http://localhost:5173 in Chrome or Edge.")
             ], "TERMINAL 2", TEAL)

    add_card(s11, Inches(8.8), Inches(1.6), Inches(3.6), Inches(5.2),
             "Step 3: Test Demo Accounts", [
                 ("Test Admin", "Click 'Admin Portal' -> Click 'Fill Demo Admin' -> Sign In.\nExplore admin consoles."),
                 ("Test Volunteer", "Open new Incognito tab -> Go to /login -> Fill volunteer credentials.\nExplore volunteer dashboard."),
                 ("Test Live Shift", "Click 'Check In' -> See the live stopwatch banner start running!"),
                 ("Troubleshooting", "If port is occupied, restart terminal. Everything is pre-configured!")
             ], "BROWSER TEST", EMERALD)

    # =========================================================================
    # SLIDE 12: Step-by-Step Live Demo Script (For Project Evaluation)
    # =========================================================================
    s12 = prs.slides.add_slide(blank_layout)
    add_bg(s12, BG_LIGHT)
    add_header(s12, "Evaluation Script", "Step-by-Step Live Demo Script for College Evaluation", "The exact 7-step sequence to show your professors / evaluators during the viva.")

    demo_steps = [
        ["Step 1: Landing Page & Theme", "Open http://localhost:5173. Toggle Dark/Light mode switch. Show feature highlights, counters, and call-to-actions."],
        ["Step 2: Volunteer Dashboard", "Log in as Alex Rivera. Show the Volunteer Dashboard: total hours counter, enrolled drives, and Gemini AI matched cards."],
        ["Step 3: Start Active Shift", "Click 'Check In' on an activity. Show the glowing Active Shift banner with real-time running stopwatch (HH:MM:SS)."],
        ["Step 4: Community Key Verification", "Open Communities page. Show community directory. Enter secret join code `ECO2026`. Show that exclusive community drives unlock."],
        ["Step 5: Checkout & Hour Calc", "Click 'Check Out' on the active shift. Point out that the system recorded exact verified elapsed hours automatically."],
        ["Step 6: Admin Issuance Console", "Switch to Admin portal (Dr. Sarah Jenkins). Open Admin Certificates. Approve Alex's certificate request with 1 click."],
        ["Step 7: QR Code Verification", "Open Alex's issued certificate. Show the high-res SVG document with golden seal and QR code. Scan or open `/verify` to show public proof!"]
    ]
    add_table_slide(s12, ["Demo Sequence", "What To Click & Explain to the Evaluator"], demo_steps, [Inches(3.2), Inches(8.533)])

    # =========================================================================
    # SLIDE 13: Top Viva Questions & Answers for the Team
    # =========================================================================
    s13 = prs.slides.add_slide(blank_layout)
    add_bg(s13, NAVY_DARK)

    tb_viva = s13.shapes.add_textbox(Inches(0.8), Inches(0.5), Inches(11.733), Inches(1.1))
    tf_viva = tb_viva.text_frame
    tf_viva.word_wrap = True
    p_v0 = tf_viva.paragraphs[0]
    p_v0.text = "VIVA VOCE PREPARATION"
    p_v0.font.size = Pt(11)
    p_v0.font.bold = True
    p_v0.font.color.rgb = EMERALD

    p_v1 = tf_viva.add_paragraph()
    p_v1.text = "Top Questions Evaluators Will Ask (And What To Answer)"
    p_v1.font.size = Pt(22)
    p_v1.font.bold = True
    p_v1.font.color.rgb = WHITE

    add_card(s13, Inches(0.8), Inches(1.7), Inches(3.6), Inches(4.5),
             "Q1: Why SQLite + Prisma?", [
                 ("What to Answer", "SQLite is an ACID-compliant embedded database that runs with zero server setup, making our demo 100% portable."),
                 ("Key Architectural Point", "Because we use Prisma ORM as an abstraction layer, switching to PostgreSQL or MySQL for production only takes 1 line change in schema.prisma!")
             ], "DATABASE QUESTION", EMERALD, NAVY_LIGHT, is_dark=True)

    add_card(s13, Inches(4.8), Inches(1.7), Inches(3.6), Inches(4.5),
             "Q2: How is attendance tamper-proof?", [
                 ("What to Answer", "We never rely on the volunteer's phone or computer clock. The server creates an immutable timestamp `new Date()` upon check-in."),
                 ("Key Architectural Point", "Check-out calculates exact millisecond elapsed time on the backend. Passcodes and QR codes ensure on-site physical presence.")
             ], "SECURITY QUESTION", BLUE, NAVY_LIGHT, is_dark=True)

    add_card(s13, Inches(8.8), Inches(1.7), Inches(3.6), Inches(4.5),
             "Q3: Why TanStack Query + Zustand?", [
                 ("What to Answer", "Zustand handles client-side state (auth token & dark mode). TanStack Query handles server-state caching."),
                 ("Key Architectural Point", "TanStack Query automatically polls the active shift every 3s and invalidates cache when checking out, giving instant reactive UI without page reloads.")
             ], "FRONTEND QUESTION", PURPLE, NAVY_LIGHT, is_dark=True)

    # Save Presentation
    output_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ServeSphere_Team_Project_Guide_and_Roadmap.pptx")
    prs.save(output_path)
    print(f"Team presentation saved successfully to: {output_path}")

if __name__ == "__main__":
    create_team_deck()
