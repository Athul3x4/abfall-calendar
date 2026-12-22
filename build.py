#!/usr/bin/env python3
"""Generates the app icons and one .ics file per zone from zones.json.
Run again after changing zones.json:  python3 build.py
"""
import json, os
from datetime import date, datetime, timedelta

NAMES = {"rest": "Restmüll", "bio": "Biomüll", "paper": "Papier", "yellow": "Gelber Sack"}

def calendars():
    os.makedirs("ics", exist_ok=True)
    for zone, events in json.load(open("zones.json", encoding="utf-8")).items():
        L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Aakri Calendar//EN", "CALSCALE:GREGORIAN",
             f"X-WR-CALNAME:Ottobrunn Zone {zone}",
             "BEGIN:VTIMEZONE", "TZID:Europe/Berlin",
             "BEGIN:DAYLIGHT", "DTSTART:19700329T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
             "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200", "END:DAYLIGHT",
             "BEGIN:STANDARD", "DTSTART:19701025T030000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
             "TZOFFSETFROM:+0200", "TZOFFSETTO:+0100", "END:STANDARD", "END:VTIMEZONE"]
        for e in events:
            d = e["date"].replace("-", "")
            L += ["BEGIN:VEVENT", f"UID:aakri-{zone}-{e['type']}-{d}@local", "DTSTAMP:20261221T000000Z",
                  f"DTSTART;TZID=Europe/Berlin:{d}T080000", f"DTEND;TZID=Europe/Berlin:{d}T081500",
                  f"SUMMARY:{NAMES[e['type']]} - Zone {zone}",
                  "BEGIN:VALARM", "ACTION:DISPLAY", f"DESCRIPTION:Morgen: {NAMES[e['type']]}",
                  "TRIGGER:-PT14H", "END:VALARM", "END:VEVENT"]
        L.append("END:VCALENDAR")
        open(f"ics/zone-{zone}.ics", "w", encoding="utf-8", newline="").write("\r\n".join(L) + "\r\n")

def icon(size, path):
    from PIL import Image, ImageDraw
    S = 1024
    im = Image.new("RGB", (S, S))
    d = ImageDraw.Draw(im)
    for y in range(S):  # vertical gradient, full bleed (iOS rounds the corners itself)
        t = y / S
        d.line([(0, y), (S, y)], fill=tuple(round(a + (b - a) * t) for a, b in zip((38, 133, 88), (12, 68, 44))))
    d.rounded_rectangle([430, 214, 594, 300], 30, outline="white", width=36)
    d.rounded_rectangle([262, 280, 762, 350], 35, fill="white")
    d.polygon([(304, 385), (720, 385), (686, 810), (338, 810)], fill="white")
    for x in (420, 512, 604):
        d.rounded_rectangle([x - 18, 465, x + 18, 725], 18, fill=(30, 110, 72))
    im.resize((size, size), Image.LANCZOS).save(path)

if __name__ == "__main__":
    calendars()
    os.makedirs("icons", exist_ok=True)
    for size, name in [(180, "apple-touch-icon"), (192, "icon-192"), (512, "icon-512")]:
        icon(size, f"icons/{name}.png")
    icon(180, "apple-touch-icon.png")  # root copy, where iOS looks by default
