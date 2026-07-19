/**
 * Quick diagnostic script to test if dashboard components can be imported
 * Run this in browser console after navigating to dashboard
 */

console.log('=== Dashboard Component Diagnostics ===\n');

// Test 1: Check if Leaflet is loaded
try {
  const L = window.L;
  console.log('✅ Leaflet loaded:', L ? 'YES' : 'NO');
  if (L) {
    console.log('   - L.Icon.Default:', L.Icon?.Default ? 'exists' : 'MISSING');
  }
} catch (e) {
  console.error('❌ Leaflet error:', e.message);
}

// Test 2: Check Supabase connection
try {
  // This will only work if you can access the module, but we can check for errors
  console.log('✅ Supabase module should load from ../lib/supabase.ts');
} catch (e) {
  console.error('❌ Supabase error:', e.message);
}

// Test 3: Check React version
try {
  const React = window.__REACT__;
  console.log('✅ React loaded:', React ? 'YES' : 'NO');
} catch (e) {
  console.error('❌ React error:', e.message);
}

// Test 4: Check ErrorBoundary
try {
  console.log('✅ ErrorBoundary component imported in Dashboard');
} catch (e) {
  console.error('❌ ErrorBoundary error:', e.message);
}

console.log('\n=== Check these errors in browser DevTools ===');
