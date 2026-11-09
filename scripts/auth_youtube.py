#!/usr/bin/env python3
"""One-time local helper to authorize your YouTube channel and print the Refresh Token for GitHub Secrets."""

import json
import os
import sys

try:
    from google_auth_oauthlib.flow import InstalledAppFlow
except ImportError:
    print("Please install google-auth-oauthlib: pip install google-auth-oauthlib")
    sys.exit(1)

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]


def main():
    print("=" * 60)
    print("YouTube Authorization Helper for Automated Posting")
    print("=" * 60)
    print("This script generates the REFRESH TOKEN needed for GitHub Actions.\n")

    client_secrets_file = "client_secret.json"
    if not os.path.exists(client_secrets_file):
        print(f"File '{client_secrets_file}' not found in current folder.")
        client_id = input("Enter your OAuth Client ID: ").strip()
        client_secret = input("Enter your OAuth Client Secret: ").strip()
        client_config = {
            "installed": {
                "client_id": client_id,
                "client_secret": client_secret,
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
            }
        }
        flow = InstalledAppFlow.from_client_config(client_config, SCOPES)
    else:
        flow = InstalledAppFlow.from_client_secrets_file(client_secrets_file, SCOPES)

    creds = flow.run_local_server(port=0, prompt="consent", access_type="offline")

    print("\n" + "=" * 60)
    print("AUTHORIZATION SUCCESSFUL!")
    print("=" * 60)
    print("\nSave these 3 values in your GitHub Repository Settings:")
    print("Go to: Repo -> Settings -> Secrets and variables -> Actions -> New repository secret\n")
    print(f"YOUTUBE_CLIENT_ID:     {creds.client_id}")
    print(f"YOUTUBE_CLIENT_SECRET: {creds.client_secret}")
    print(f"YOUTUBE_REFRESH_TOKEN: {creds.refresh_token}")
    print("=" * 60)


if __name__ == "__main__":
    main()
