from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable

OUTPUT = r"c:\Users\HP\Downloads\mohakin-climbers-source (2)\mohakin-climbers-source\Mohakin-Climbers-Admin-Guide.pdf"

doc = SimpleDocTemplate(
    OUTPUT,
    pagesize=A4,
    rightMargin=2 * cm,
    leftMargin=2 * cm,
    topMargin=2 * cm,
    bottomMargin=2 * cm,
    title="Mohakin Climbers — Website & Admin Panel Guide",
)

styles = getSampleStyleSheet()
h1 = ParagraphStyle("H1", parent=styles["Heading1"], fontSize=20, textColor=colors.HexColor("#14532d"), spaceAfter=6)
h2 = ParagraphStyle("H2", parent=styles["Heading2"], fontSize=14, textColor=colors.HexColor("#15803d"), spaceBefore=14, spaceAfter=6)
h3 = ParagraphStyle("H3", parent=styles["Heading3"], fontSize=11, textColor=colors.HexColor("#1f2937"), spaceBefore=10, spaceAfter=4)
body = ParagraphStyle("Body", parent=styles["Normal"], fontSize=10, leading=14, spaceAfter=6)
bullet = ParagraphStyle("Bullet", parent=body, leftIndent=14, bulletIndent=4)
note = ParagraphStyle(
    "Note",
    parent=body,
    backColor=colors.HexColor("#f0fdf4"),
    borderColor=colors.HexColor("#86efac"),
    borderWidth=1,
    borderPadding=8,
    spaceBefore=6,
    spaceAfter=8,
)

story = []

def add_title(text):
    story.append(Paragraph(text, h1))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#15803d")))
    story.append(Spacer(1, 8))

def add_h2(text):
    story.append(Paragraph(text, h2))

def add_h3(text):
    story.append(Paragraph(text, h3))

def add_p(text):
    story.append(Paragraph(text, body))

def add_b(text):
    story.append(Paragraph(f"• {text}", bullet))

def add_note(text):
    story.append(Paragraph(text, note))

# Title
add_title("Mohakin Climbers — Admin Panel & Website Guide")
add_p("This guide explains how to manage the Mohakin Climbers website without any coding knowledge. It covers how to sign in, how every tab and button works, what was recently updated, and how to change the admin password.")

# 1. Accessing Admin
add_h2("1. How to Access the Admin Panel on Your Live Domain")
add_p("Once the website is live on your domain (for example, <b>https://mohakinclimbers.com</b>), open your browser and go to:")
add_note("<b>https://your-domain.com/admin</b>")
add_b("Enter your <b>Username</b> (default: <i>admin</i>) and <b>Password</b>.")
add_b("Click <b>Show</b> inside the password box if you want to double-check what you typed.")
add_b("Click <b>Sign in</b>.")
add_h3("Automatic Security & Sign-Out Rules")
add_b("<b>1-Minute Inactivity Timeout:</b> If you leave the admin panel open without moving the mouse, typing, or scrolling for 1 minute, it automatically signs you out.")
add_b("<b>Screen Off / Tab Switch:</b> If your phone or computer screen turns off, or you switch away from the tab, it signs you out immediately.")
add_b("<b>Back Button Protection:</b> After signing out (using the red <b>Sign out</b> button at the top right), pressing the browser Back button will not let anyone back into the dashboard.")

# 2. Golden Rule
add_h2("2. The Most Important Rule: Always Click Publish")
add_note("Adding or editing a photo, destination, route, itinerary, or phone number only updates your draft on screen. <b>Nothing appears on the live website until you click the Publish button</b> at the bottom of that tab.")

# 3. Photos & Videos
add_h2("3. Photos & Videos Tab")
add_p("Use this tab to upload new photos or videos to your website Gallery, and to make them available for your Destinations.")
add_b("<b>Upload a file:</b> Click <i>Choose File</i> and select a photo (JPG, PNG, WebP, GIF, AVIF) or video (MP4, WebM, MOV) up to 100 MB. Uploaded files are stored securely on Cloudinary.")
add_b("<b>Or enter a media URL:</b> Instead of uploading, you can paste an <i>https://</i> link to an image or video.")
add_b("<b>Type:</b> Choose <i>Photo</i> or <i>Video</i> (auto-detected when uploading a file).")
add_b("<b>Caption *:</b> Write a short description (required). This appears under the photo in the Gallery.")
add_b("<b>Add to gallery button:</b> Adds the photo/video to the top of the list below.")
add_b("<b>Remove button:</b> Deletes a photo/video from the gallery.")
add_b("<b>Publish gallery button:</b> Saves your changes so the new photos/videos appear on the live <i>/gallery</i> page (newest items appear first).")

# 4. Destinations
add_h2("4. Destinations Tab (Treks & Safaris)")
add_p("Use this tab to manage mountains, treks, and wildlife safaris.")
add_b("<b>Destination Cards at the Top:</b> Click any card to edit it. Click the red <b>✕ Remove</b> button on a card to delete that destination.")
add_b("<b>Display Name, Country, Summit / Highlight:</b> Edit the title, country (e.g. Kenya or Tanzania), and main highlight.")
add_b("<b>Type (important):</b> If the Type contains the word <b>Safari</b> (for example <i>Safari</i> or <i>Wildlife Safari</i>), it will automatically appear on the <b>Safaris</b> page instead of the Treks page. Otherwise, it appears on the <b>Treks</b> page.")
add_b("<b>Number of Parks (Safaris only):</b> When Type includes <i>Safari</i>, a <b>Number of Parks</b> box appears. Enter how many parks the safari visits. (The number of days is automatically calculated from the Itinerary!)")
add_b("<b>Card Image & Hero / Banner Image — Pick button:</b> Click <b>Pick</b> next to either image box to open a grid of all photos from your Gallery. Click any photo to select it, or paste an <i>https://</i> URL.")
add_b("<b>Introduction & About section:</b> Write paragraphs separated by a blank line (press Enter twice).")
add_b("<b>Trek Routes (Treks only):</b> Click <b>+ Add route</b> to add a route under that mountain (enter a unique Route Slug, Route Name, Summary, Duration, Start, and End). Each route gets <b>Itinerary</b> and <b>Customize</b> buttons on the website and appears in the Itineraries tab. Click <b>Remove route</b> to delete one.")
add_b("<b>+ Add a new destination:</b> Click this at the bottom to create a brand-new trek or safari destination, then click <b>Add destination</b>.")
add_b("<b>Publish destination changes button:</b> Saves everything to the live website (new destinations appear first).")

# 5. Itineraries
add_h2("5. Itineraries Tab")
add_p("Use this tab to add or edit the day-by-day schedule for any Trek, Trek Route, or Safari.")
add_b("<b>Trip dropdown:</b> Select the trek, route, or safari you want to edit. Any new safari or trek route you added in Destinations automatically appears here.")
add_b("<b>Day cards:</b> Click any day to expand it. Edit <b>Day label</b> (e.g. Day 01), <b>Title</b>, <b>Elevation</b>, <b>Distance</b>, <b>Duration</b>, and <b>Description</b> (leave a blank line between paragraphs).")
add_b("<b>+ Add day button:</b> Adds a new day to the trip.")
add_b("<b>Remove button:</b> Deletes that day.")
add_b("<b>Publish itinerary button:</b> Saves the itinerary to the live website. On Safaris, the number of days shown on the safari card updates automatically to match the number of days you added.")

# 6. Contact Details
add_h2("6. Contact Details Tab")
add_p("Use this tab to update the public contact information shown on the Contact page:")
add_b("<b>Main phone</b> & <b>Alternative phone</b>")
add_b("<b>Public email address</b>")
add_b("<b>Map search query</b> (used for the embedded Google Map)")
add_b("<b>Address</b>")
add_b("Click <b>Publish contact details</b> to make the new contact details live.")

# 7. Summary of New Changes
add_h2("7. Summary of Recent Website Improvements")
add_b("<b>Single-Admin Security:</b> Protected admin login with encrypted (bcrypt) password, 1-minute inactivity timeout, screen-off auto-logout, Back-button protection, rate limiting, security headers, and XSS input sanitization.")
add_b("<b>Cloudinary Media Storage:</b> Uploaded photos and videos are stored securely on Cloudinary CDN.")
add_b("<b>Image Picker:</b> Pick destination Card and Hero images directly from your uploaded Gallery.")
add_b("<b>Smart Safari & Trek Routing:</b> Destinations marked as <i>Safari</i> appear on the Safaris pages with Itinerary & Customize buttons, auto-calculated days, and Number of Parks. Trek destinations support custom routes.")
add_b("<b>Newest First:</b> Newly added gallery items, treks, routes, and safaris appear at the top.")
add_b("<b>SEO Optimization:</b> Configured search metadata and structured data for <i>Mountain Climbers in Mt. Kenya, Kenya & East Africa</i>.")

# 8. Changing Password
add_h2("8. How to Change the Admin Password")
add_p("For security, the admin password is never stored in plain text—it is stored as an encrypted hash in your backend server settings (<b>Render</b> environment variables, or <i>server/.env</i> locally).")
add_p("<b>To change the password:</b>")
add_b("<b>Step 1:</b> On a computer with Node.js installed, open a terminal in the project's <i>server</i> folder and run:<br/><i>node -e \"const b=require('bcryptjs'); console.log(b.hashSync('YOUR_NEW_PASSWORD', 12));\"</i>")
add_b("<b>Step 2:</b> Copy the long encrypted text that prints out (it starts with <i>$2a$12$...</i>).")
add_b("<b>Step 3:</b> Log in to your <b>Render</b> dashboard → open your backend service → <b>Environment</b> → find <b>CMS_ADMIN_PASSWORD_HASH</b> → paste the new hash and click <b>Save Changes</b>.")
add_b("<b>Step 4:</b> Render will automatically restart with your new password active.")

doc.build(story)
print("PDF created successfully:", OUTPUT)
