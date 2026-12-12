// Keep failures visible even if the generated editor bundle is absent.
try {
  await import('./editor.js');
} catch (error) {
  console.error('MGU Markdown Editor startup failed:', error);
  const status = document.getElementById('status');
  if (status) status.textContent = 'Editor failed to start. Build the application or reinstall the complete distribution. See Help & feedback.';
  const preview = document.getElementById('preview-state');
  if (preview) preview.textContent = 'Unavailable';
}
