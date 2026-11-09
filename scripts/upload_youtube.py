#!/usr/bin/env python3
"""Uploads a video to YouTube using the YouTube Data API v3 via OAuth2 Refresh Token."""

import argparse
import os
import sys
import json
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]


def get_authenticated_service():
    client_id = os.environ.get("YOUTUBE_CLIENT_ID")
    client_secret = os.environ.get("YOUTUBE_CLIENT_SECRET")
    refresh_token = os.environ.get("YOUTUBE_REFRESH_TOKEN")

    if not client_id or not client_secret or not refresh_token:
        print("ERROR: Missing YouTube credentials in environment variables.", file=sys.stderr)
        print("Ensure YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, and YOUTUBE_REFRESH_TOKEN are set.", file=sys.stderr)
        sys.exit(1)

    credentials = Credentials(
        None,
        refresh_token=refresh_token,
        token_uri="https://oauth2.googleapis.com/token",
        client_id=client_id,
        client_secret=client_secret,
        scopes=SCOPES,
    )
    return build("youtube", "v3", credentials=credentials)


def upload_video(file_path, title, description, tags, category_id="23", privacy_status="public"):
    youtube = get_authenticated_service()

    body = {
        "snippet": {
            "title": title[:100],
            "description": description,
            "tags": tags,
            "categoryId": category_id,
            "defaultLanguage": "en",
        },
        "status": {
            "privacyStatus": privacy_status,
            "selfDeclaredMadeForKids": False,
        },
    }

    media = MediaFileUpload(
        file_path,
        chunksize=1024 * 1024 * 5,
        resumable=True,
        mimetype="video/mp4",
    )

    print(f"Uploading {file_path} to YouTube...")
    request = youtube.videos().insert(
        part="snippet,status",
        body=body,
        media_body=media,
    )

    response = None
    while response is None:
        status, response = request.next_chunk()
        if status:
            print(f"Uploaded {int(status.progress() * 100)}%")

    video_id = response.get("id")
    video_url = f"https://www.youtube.com/watch?v={video_id}"
    print(f"\nSUCCESS! Video uploaded.")
    print(f"Video ID: {video_id}")
    print(f"Video URL: {video_url}")
    return video_id, video_url


def main():
    parser = argparse.ArgumentParser(description="Upload MP4 to YouTube")
    parser.add_argument("file", help="Path to video MP4 file")
    parser.add_argument("--title", required=True, help="Video title")
    parser.add_argument("--description", default="", help="Video description")
    parser.add_argument("--tags", default="", help="Comma-separated tags")
    parser.add_argument("--category", default="23", help="Category ID (23=Comedy, 27=Education)")
    parser.add_argument("--privacy", default="public", choices=["public", "private", "unlisted"])

    args = parser.parse_args()
    tags_list = [t.strip() for t in args.tags.split(",") if t.strip()]

    upload_video(
        file_path=args.file,
        title=args.title,
        description=args.description,
        tags=tags_list,
        category_id=args.category,
        privacy_status=args.privacy,
    )


if __name__ == "__main__":
    main()
