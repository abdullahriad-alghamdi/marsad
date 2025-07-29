# Marsad Testing Checklist 🧪

**Complete Testing Guide for All Features**

---

## 🚀 **Deployment & Environment Testing**

### Live Site Access

- [ ] **Access the app**: Visit https://marsad-vs.netlify.app
- [ ] **Page loads correctly**: No white screen or errors
- [ ] **Check console**: No critical JavaScript errors
- [ ] **Check network**: All Firebase/Cloudinary connections working
- [ ] **Test on different devices**: Desktop, tablet, mobile
- [ ] **Test different browsers**: Chrome, Firefox, Safari, Edge

### Environment Variables

- [ ] **Firebase connection**: Data loads and saves properly
- [ ] **Cloudinary integration**: Image uploads and deletions work
- [ ] **Real-time sync**: Multiple browsers show same data

---

## 🎨 **UI/UX & Theme Testing**

### Theme System

- [ ] **Light theme**: Click theme toggle, verify light mode
- [ ] **Dark theme**: Click theme toggle, verify dark mode
- [ ] **Theme persistence**: Refresh page, theme should persist
- [ ] **Responsive design**: Test on mobile/tablet layouts
- [ ] **RTL layout**: Arabic text displays right-to-left correctly

### Navigation

- [ ] **Header navigation**: Click between "لوحة التحكم", "التقرير اليومي", "الروابط المهمة"
- [ ] **Mobile menu**: Test hamburger menu on mobile
- [ ] **Clock toggle**: Show/hide clock (dashboard only)
- [ ] **Page state**: Navigation preserves current shift/data

---

## ⏰ **Time & Shift Management**

### Clock Component

- [ ] **Clock display**: Real-time clock shows current time
- [ ] **Clock toggle**: Can hide/show clock from header
- [ ] **Clock persistence**: Setting persists after refresh

### Shift System

- [ ] **Current shift detection**: App shows correct shift (Night/Morning/Evening)
- [ ] **Shift tabs**: Can click to view different shifts
- [ ] **Automatic transition**: Leave app open across shift change
- [ ] **Data preservation**: Previous shift data saved when transitioning
- [ ] **Catch-up mechanism**: Close app during shift, reopen in new shift
- [ ] **Timestamp accuracy**: Shifts change at correct times (6 AM, 2 PM, 10 PM)

---

## 📊 **Dashboard & Counter Testing**

### Visitor Counter

- [ ] **Display accuracy**: Shows total visitors for current shift
- [ ] **Large number display**: Handles large visitor counts properly
- [ ] **Real-time updates**: Updates when countries are modified

### Support Counters

- [ ] **Concierge counter**: Click +/- buttons, verify changes
- [ ] **Ratings counter**: Click +/- buttons, verify changes
- [ ] **Maps counter**: Click +/- buttons, verify changes
- [ ] **MOD counter**: Click +/- buttons, verify changes
- [ ] **Direct editing**: Click on number to edit directly
- [ ] **Input validation**: Negative numbers are prevented
- [ ] **Keyboard controls**: Enter to confirm, Escape to cancel

---

## 🌍 **Visitor Registration Testing**

### Country Search & Addition

- [ ] **Search functionality**: Type country name (Arabic/English)
- [ ] **Autocomplete**: Shows matching countries in dropdown
- [ ] **Flag display**: Country flags appear correctly
- [ ] **Add existing country**: Select from dropdown, add visitors
- [ ] **Add new country**: Search non-existent country, add it
- [ ] **Visitor count validation**: Requires positive number

### Country Management

- [ ] **Inline editing**: Click on visitor count to edit
- [ ] **Increment/decrement**: Use +/- buttons for each country
- [ ] **Delete country**: Use trash button to remove country
- [ ] **Total calculation**: Footer shows correct total visitors
- [ ] **Empty state**: Table handles no countries gracefully

### Modal Operations

- [ ] **Add country modal**: Opens when searching unknown country
- [ ] **Arabic name input**: Enter Arabic country name
- [ ] **English name input**: Enter English country name
- [ ] **Validation**: Both names required for submission
- [ ] **Save functionality**: New country appears in dropdown

---

## 📈 **Session Summary Testing**

### Current Shift Summary

- [ ] **Summary display**: Shows current shift statistics
- [ ] **Collapsible interface**: Click to expand/collapse
- [ ] **Visitor count**: Matches main dashboard counter
- [ ] **Support stats**: Shows concierge, ratings, maps, MOD counts
- [ ] **Icon display**: Each stat shows appropriate icon

### Daily Total

- [ ] **Total calculation**: Combines all shifts for the day
- [ ] **Separate display**: Clearly distinguished from current shift
- [ ] **Data accuracy**: Manual verification of calculations
- [ ] **Empty handling**: Hides sections when no data exists

---

## 📋 **Daily Report Testing**

### Navigation & Access

- [ ] **Report page access**: Navigate to "التقرير اليومي"
- [ ] **Multi-step form**: Step 1 (Checklist), Step 2 (Stats), Step 3 (Signatures)
- [ ] **Navigation buttons**: Next/Previous work correctly
- [ ] **Data persistence**: Form data persists between steps

### Step 1: Checklist

- [ ] **Accordion interface**: Click to expand checklist items
- [ ] **Status selection**: Choose between أخضر/أصفر/أحمر
- [ ] **Action taken checkbox**: Mark actions as taken
- [ ] **Details field**: Add notes for each item
- [ ] **Form validation**: Required fields properly validated

### Step 2: Statistics

- [ ] **Auto-populated data**: Current shift data pre-filled
- [ ] **Manual editing**: Can override auto-filled values
- [ ] **Number validation**: Only accepts valid numbers
- [ ] **Calculation accuracy**: Totals calculated correctly

### Step 3: Signatures & Review

- [ ] **Reviewer selection**: Choose from existing reviewers
- [ ] **Add new reviewer**: Modal opens to add reviewer
- [ ] **Signature pads**: Can draw signatures in all 3 pads
- [ ] **Clear signatures**: Can clear and redraw
- [ ] **Signature validation**: Requires signatures before PDF

### PDF Generation

- [ ] **PDF creation**: Click "إنشاء PDF" generates file
- [ ] **PDF content**: All form data appears correctly
- [ ] **Signature inclusion**: Digital signatures embedded
- [ ] **Professional formatting**: PDF looks professional
- [ ] **Arabic support**: Arabic text renders properly

---

## 📱 **Link Management Testing**

### Links Page Navigation

- [ ] **Page access**: Navigate to "الروابط المهمة"
- [ ] **Search functionality**: Search for links by name
- [ ] **Category filtering**: Links grouped by categories
- [ ] **Responsive grid**: Links display in responsive grid

### Link Operations

- [ ] **Add new link**: Click "إضافة رابط جديد"
- [ ] **Link form**: Name, URL, category selection required
- [ ] **Image upload**: Can upload and crop images
- [ ] **Image preview**: Uploaded images show preview
- [ ] **Edit link**: Click context menu → edit
- [ ] **Delete link**: Click context menu → delete with confirmation

### Image Management

- [ ] **Image upload**: Select image file from device
- [ ] **Image cropping**: Crop tool appears and works
- [ ] **Image optimization**: Images optimized via Cloudinary
- [ ] **Image deletion**: Old images deleted when link removed
- [ ] **Cloudinary integration**: Images stored securely

### Category Management

- [ ] **Manage categories**: Click "إدارة التصنيفات"
- [ ] **Add category**: Enter new category name
- [ ] **Edit category**: Edit existing category names
- [ ] **Delete category**: Remove categories (with validation)
- [ ] **Drag to reorder**: Change category display order
- [ ] **Category validation**: Prevents empty/duplicate names

---

## 📚 **Session History Testing**

### History Display

- [ ] **History page access**: Navigate from dashboard
- [ ] **Date filtering**: Filter by specific date
- [ ] **Search functionality**: Search by country name
- [ ] **Pagination**: Navigate through multiple pages
- [ ] **Clear filters**: Reset all filters button

### Data Viewing

- [ ] **Session details**: Click to view full session data
- [ ] **Shift breakdown**: See all shifts for selected day
- [ ] **Country statistics**: Detailed country visitor data
- [ ] **Export functionality**: Export session data
- [ ] **Data accuracy**: Verify historical data matches records

### Advanced Features

- [ ] **Advanced mode**: Enter admin password
- [ ] **Bulk selection**: Select multiple sessions
- [ ] **Batch delete**: Delete selected sessions
- [ ] **Month deletion**: Delete entire month's data
- [ ] **Confirmation dialogs**: All deletions require confirmation

---

## 🔄 **Data Export Testing**

### Excel Export

- [ ] **Export button**: Click "تصدير Excel"
- [ ] **File generation**: XLSX file downloads
- [ ] **Data accuracy**: All current data included
- [ ] **Formatting**: Professional spreadsheet formatting
- [ ] **Arabic support**: Arabic text displays correctly

### PDF Export

- [ ] **Export button**: Click "تصدير PDF"
- [ ] **File generation**: PDF file downloads
- [ ] **Content accuracy**: Current shift data included
- [ ] **Visual formatting**: Professional PDF layout
- [ ] **Arabic rendering**: Arabic text renders properly

---

## 💾 **Data Persistence Testing**

### Firebase Integration

- [ ] **Real-time sync**: Changes appear in other browser tabs
- [ ] **Data saving**: All changes automatically saved
- [ ] **Connection handling**: Works with intermittent connectivity
- [ ] **Error handling**: Graceful handling of connection issues

### Local Storage

- [ ] **Theme persistence**: Theme choice survives refresh
- [ ] **Clock visibility**: Clock show/hide setting persists
- [ ] **Form data**: Partially completed forms persist

### Data Integrity

- [ ] **Shift transitions**: No data loss during automatic transitions
- [ ] **Browser refresh**: All data preserved after refresh
- [ ] **Multiple devices**: Same data visible on all devices
- [ ] **Concurrent editing**: Multiple users can work simultaneously

---

## 🔒 **Security & Validation Testing**

### Input Validation

- [ ] **Required fields**: Forms prevent submission without required data
- [ ] **Number validation**: Counters reject negative numbers
- [ ] **URL validation**: Link URLs must be valid format
- [ ] **Image validation**: Only image files accepted for upload

### Access Control

- [ ] **Admin password**: Advanced features require correct password
- [ ] **Signed uploads**: Cloudinary uploads use signed presets
- [ ] **Data protection**: No unauthorized data modification possible

---

## 🐛 **Error Handling Testing**

### Network Issues

- [ ] **Offline behavior**: App handles being offline
- [ ] **Reconnection**: Automatically syncs when back online
- [ ] **Failed uploads**: Retry mechanism for failed operations
- [ ] **Error notifications**: User-friendly error messages

### Edge Cases

- [ ] **Large numbers**: Handles very large visitor counts
- [ ] **Special characters**: Handles unicode in names/text
- [ ] **Empty states**: Graceful handling of no data
- [ ] **Rapid clicking**: Prevents double-submissions

---

## 📱 **Performance Testing**

### Load Times

- [ ] **Initial load**: App loads within 3 seconds
- [ ] **Page transitions**: Smooth navigation between pages
- [ ] **Image loading**: Images load quickly via CDN
- [ ] **Large datasets**: Performance with lots of historical data

### Responsiveness

- [ ] **Mobile performance**: Smooth on mobile devices
- [ ] **Touch interactions**: All buttons work on touch devices
- [ ] **Keyboard navigation**: Accessible via keyboard
- [ ] **Screen readers**: Basic accessibility compliance

---

## ✅ **Final Validation**

### Complete Workflow Test

- [ ] **Full day simulation**:
  1. Start in morning shift
  2. Add visitors and counters
  3. Generate daily report
  4. Add some links with images
  5. Export data to Excel/PDF
  6. Navigate to history
  7. Verify all data is preserved

### Multi-User Test

- [ ] **Open app in 2+ browsers**
- [ ] **Make changes in one browser**
- [ ] **Verify changes appear in other browsers**
- [ ] **Test concurrent editing**

### Production Environment

- [ ] **Live deployment**: All features work in production
- [ ] **Environment variables**: All credentials properly configured
- [ ] **CDN performance**: Images load quickly
- [ ] **Database connectivity**: Firebase connection stable

---

## 🚨 **Critical Issues to Watch For**

- **White screen on load** → Check environment variables
- **Images not uploading** → Verify Cloudinary configuration
- **Data not saving** → Check Firebase connection
- **Shift transitions failing** → Verify time zone settings
- **PDF generation errors** → Check browser compatibility
- **Mobile layout broken** → Test responsive design

---

## 📝 **Testing Notes**

**Environment:** https://marsad-vs.netlify.app  
**Testing Date:** ******\_******  
**Tested By:** ******\_******  
**Browser/Device:** ******\_******

**Critical Issues Found:**

- ***
- ***
- ***

**Recommendations:**

- ***
- ***
- ***

---

**🎯 Success Criteria: All checkboxes should be ✅ for production readiness**
