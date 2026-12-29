# Hutors video classroom

`/classroom/<booking id>` (opens from "Join classroom" on a confirmed, paid online lesson).

## Features
- Camera and microphone check before joining; gallery view, spotlight when someone shares their screen, pin a person.
- Mute, camera off, screen sharing (desktop browsers), raise hand, emoji reactions, People list.
- Shared whiteboard both people can draw on (colours, sizes, eraser, undo, clear).
- Chat that is saved with the lesson, and file sharing (up to 25 MB, private to the people in the lesson).
- Live captions (English or French) where the browser supports speech recognition (Chrome, Edge, Safari).
- Recording by the teacher (computer browsers). Everyone sees a "Recording" notice. The file is saved on the teacher's own device.
- Teacher controls: mute everyone, end the lesson for everyone.
- Choose microphone, camera and speaker; lesson timer; connection status; automatic reconnecting; backup classroom (`?backup=1`, Jitsi).
- Up to a handful of people per lesson (student, parent who booked, teacher): every pair connects directly.

## How it works
Video goes directly between browsers (WebRTC). Supabase Realtime carries only set-up messages, drawing, reactions and live chat on a channel named after the secret room code (`lesson_room`). Chat history is in `lesson_messages`; shared files are in the private `lesson-files` bucket. Both are readable only by the lesson's people (and admins for chat).

## Setup
1. Run `run_033.sql` in Supabase (saved chat and file sharing).
2. Optional Vercel variables for a TURN relay, needed on some mobile or strict networks: `TURN_URLS` (comma separated), `TURN_USERNAME`, `TURN_CREDENTIAL` (Metered, Twilio and Cloudflare have free plans).
3. Realtime must allow public channels (the default).

## Not included
Background blur and virtual backgrounds, cloud recording, transcripts saved to the lesson, breakout rooms, and meetings with dozens of people (this design suits small lessons).
