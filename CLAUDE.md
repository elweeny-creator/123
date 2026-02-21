# CLAUDE.md

## Project Overview

This repository contains a scraped Facebook group dataset (`dataset_facebook-post-scraper_2026-01-08_00-30-29-764.json`). The data was collected from healthcare/clinician community groups and includes posts, comments, user metadata, and engagement metrics.

## Dataset Structure

The JSON file is an array of post objects. Each post has the following schema:

| Field            | Type     | Description                                      |
|------------------|----------|--------------------------------------------------|
| `createdAt`      | number   | Unix timestamp of post creation                  |
| `url`            | string   | Permalink to the original Facebook post          |
| `user`           | object   | Author info (`id`, `name`, `url`)                |
| `text`           | string   | Post body text                                   |
| `attachments`    | array    | Media/link attachments                           |
| `reactionCount`  | number   | Total reactions on the post                      |
| `shareCount`     | number   | Number of shares                                 |
| `commentCount`   | number   | Number of comments                               |
| `topComments`    | array    | Top-level comments with `text`, `createdAt`, `author`, `url`, `attachments` |
| `groupId`        | string   | Facebook group ID the post belongs to            |

## Notes

- The dataset is ~17 MB. Standard `json.load()` may fail due to occasional malformed entries (e.g., trailing commas or unquoted keys around line 39876). Use a fault-tolerant parser or preprocess before loading.
- Timestamps are Unix epoch seconds.
- User data includes profile picture URLs that may expire over time.

## Development Conventions

- **Language**: Python 3.11+ is available in the environment.
- **Data processing**: Prefer `pandas` or `ijson` for large-file handling if full parsing is needed.
- **Git**: Develop on feature branches; push to `origin` with `-u` flag.

## Common Tasks

- **Load dataset (tolerant)**: Use `ijson` for streaming or preprocess with a regex pass to fix JSON issues before loading.
- **Analysis**: Aggregate by group, time range, engagement metrics, or text content.
- **Export**: Convert to CSV/Parquet for downstream use.
