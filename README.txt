FIRST AID: YOU ARE THE FIRST RESPONDER
Dr. Hanan H. Alrazzuqi  |  Head of ER Department, Farwaniya Hospital
Prepared by: Dr. Bahaa Ahmed Hussien  |  ER Physician

Before class
------------
Read Clinical_review.txt and confirm flagged items with a qualified instructor
using the applicable local protocol. The Source panel preserves the supplied
wording for comparison. It includes material that needs review. Use the main
slides for teaching once approved.

Start on Windows
----------------
1. Extract the entire ZIP into a writable folder. Open Dina_Morph.
2. Make sure Python 3.8 or later and a current browser are installed before
   going offline. Chrome on Windows was used for testing.
3. Double-click start_local_server.bat. Leave its window open during class.
4. If the browser does not open, copy the address printed in the window
   into Chrome. It starts with http://127.0.0.1 and works on this computer.
5. When finished, close the presentation and press Ctrl+C in the server window.

On macOS or Linux, install Python 3 if needed, open Terminal in the extracted
Dina_Morph folder and run
    sh start_local_server.sh
Keep Terminal open. Use Ctrl+C to stop the server.

Use the supplied launcher offline, or host the folder on any static web server
(such as GitHub Pages, Netlify, or Vercel) to share via a web link. No
sign-in, extra Python packages, or external internet fonts are required.

Share online via GitHub Pages
-----------------------------
1. Upload all files inside Dina_Morph (including index.html, media/images/,
   slides.json, manifest.json, .nojekyll) to a GitHub repository.
2. In GitHub: Settings -> Pages -> Deploy from a branch -> main / (root).
3. Share the generated URL (works on desktop, tablet, and mobile).

Present
-------
Begin or Next and Previous move one slide. The left and right arrow keys
do the same. On a touch display, swipe horizontally away from the video.
Home and End go to the first and last slides. Click Intro or a case at the top
to jump to that section. The progress segments also jump to individual slides.

F       Toggle full screen. F11 is a browser alternative on Windows.
M       Open the index of all 30 slides. The grid icon opens it too.
Space   Open Focus to show a point in large type. Step through with Space
        or arrows. With no points to focus on, Space goes to the next slide.
Esc     Close an open panel. The browser may exit full screen first.
P       Open Presenter notes. Arrow keys follow the slides. Press P to close.
S       Open the original source and review notes for this topic.
Q       Open the scenario on slides 2, 12, 16, 20, 27 and 29. Choose an
        answer to reveal feedback. Use Reset to try again.
R       Refresh media and see the file report.

On slide 6 choose a letter to go to its assessment topic. Try the practice
timers on slides 8 and 19 and the visual rhythm guide on slide 13. The rhythm
is a silent practice aid. Browser timing can vary. If transitions are very
short, check whether the device has a reduced-motion preference enabled.

For private notes, use an extended desktop. Before projecting, press P,
choose Open separate window and move that window to your own screen. Put
only the slide window on the projector. Test an arrow key in the notes window.
Allow pop-ups for this local address if prompted. Mirroring displays will show
both windows to the audience. The in-page Presenter panel is visible to viewers.

Add or replace images
--------------------
1. Choose the exact name below. Copy the JPEG file into media/images/.
   The ratio in brackets is a framing guide. Do not type it into the name.
2. For a replacement, overwrite the old file using its existing name.
3. Select REFRESH MEDIA and wait for the report. Click a filename in the
   report to see its frame. A fresh scan also runs on each page load.
4. Use the Image tabs where a slide has multiple images. Click an image or
   the enlarge icon for a larger view.

Use real JPEG files ending in .jpg. Renaming the extension does not convert
a file. There is no need to edit any code or JSON.

media/images/  |  28 JPEG images
  S01_COVER_RESPONDER.jpg   (1:1)
  S05_SCENE_SAFETY.jpg   (4:3)
  S07_AIRWAY_HEAD_TILT.jpg   (4:3)
  S07_AIRWAY_JAW_THRUST.jpg   (4:3)
  S09_CAROTID_PULSE.jpg   (4:3)
  S10_EXPOSURE_BODY_CHECK.jpg   (4:3)
  S11_RECOVERY_POSITION.jpg   (4:3)
  S12_COLLAPSE_SCENARIO.jpg   (4:3)
  S13_CPR_HAND_PLACEMENT.jpg   (4:3)
  S14_AED_PADS.jpg   (4:3)
  S15_CHILD_INFANT_CPR.jpg   (4:3)
  S16_CHOKING_SIGNS.jpg   (4:3)
  S17_HEIMLICH_POSITION.jpg   (4:3)
  S20_BLEEDING_TYPES.jpg   (4:3)
  S21_NOSEBLEED_POSITION.jpg   (4:3)
  S21_SHOCK_SIGNS.jpg   (4:3)
  S22_BURN_DEGREES.jpg   (4:3)
  S23_FORBIDDEN_REMEDIES.jpg   (4:3)
  S24_CHEMICAL_ELECTRICAL_BURNS.jpg   (4:3)
  S25_FRACTURE_DISLOCATION_SPRain.jpg   (4:3)
  S26_SPINAL_INJURY.jpg   (4:3)
  S27_BLOOD_SUGAR_SIGNS.jpg   (4:3)
  S28_SEIZURE_FIRST_AID.jpg   (4:3)
  S29_HEART_ATTACK_SIGNS.jpg   (4:3)
  S29_STROKE_FAST.jpg   (4:3)
  S30_ANAPHYLAXIS.jpg   (4:3)
  S30_HEAT_EMERGENCIES.jpg   (4:3)
  S30_POISONING.jpg   (4:3)

Troubleshooting
---------------
Missing       Check the spelling, capital letters, the folder and the extension.
              Show file extensions to spot a double suffix such as .jpg.jpg.
              Preserve the mixed case of S25_FRACTURE_DISLOCATION_SPRain.jpg.
Unreadable    Open the file in the browser. Check for damage or unsupported
              codecs. Finish copying to a local drive and refresh again.
Offline       Reopen the launcher and use the address it prints.
Small text    Use full screen or Focus. Prefer a landscape screen for groups.
No motion     Check the operating system's accessibility settings. The deck
              respects reduced motion automatically.

Move to another computer
------------------------
Copy the whole extracted Dina_Morph folder, including both media folders and
any files you added. If sending a ZIP, compress that updated folder again.
Check Python and the browser on the destination, then run the launcher there.
The original ZIP stays empty of images and video after you add local files.

Folder guide
------------
index.html               Browser layout
styles.css               Typography, colours and diagram styles
app.js                   Navigation, animations, activities and media scan
slides.json              Slide content, original source, quizzes and notes
manifest.json            Required filenames, frame IDs, descriptions and ratios
media/images/            Your JPEG files
server.py                Local server and media availability check
start_local_server.bat   Windows launcher
start_local_server.sh    macOS and Linux launcher
Clinical_review.txt      Review notes and optional reference URLs
QA_Report.txt            Test scope, limits and missing files
README.md                GitHub repository & GitHub Pages guide
README.txt               This guide
.gitignore               Git ignore rules
.nojekyll                GitHub Pages static-site marker
