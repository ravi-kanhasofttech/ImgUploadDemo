# Architecture & Development Notes

## Overview

React Native app with Expo for image upload system using Supabase. Modular architecture with Expo Router and TypeScript.

## Architecture Decisions

- **Layered Architecture**: Presentation layer (`app/`) for UI, business logic layer (`lib/`) for utilities
- **Supabase Backend**: Chosen for RLS policies, storage buckets, and PostgreSQL database
- **Image Pipeline**: Compression → Blob conversion → Upload → Database insert → Navigation
- **Error Handling**: User-friendly alerts at async boundaries
- **Fallback Logic**: Confirmation screen fetches data from DB if navigation params incomplete

## Challenges Faced

Not applicable

## Future Improvements

If given more time:

1. **Capture Camera Photo Functionality**: Add direct camera capture option for taking photos within the app
2. **Supabase Auth Control Functionality**: Implement user authentication to associate memories with users and enable access control
3. **More Cropping & Image Effect Functionality**: Enhance image editing with advanced cropping tools and image effects/filters
