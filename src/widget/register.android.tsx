import { registerWidgetTaskHandler } from 'react-native-android-widget';
import { idleView } from '../logic/widget';
import { FormaWidget } from './FormaWidget';
import { widgetView } from './state';

// Android asks for a picture when the widget is added, resized, or due for its regular update, also with
// the app closed: this runs without the app's screens and reads the same local database.
registerWidgetTaskHandler(async ({ widgetAction, widgetInfo, renderWidget }) => {
  if (widgetAction === 'WIDGET_DELETED') return;
  const { width, height, screenInfo } = widgetInfo;
  const draw = (view: typeof idleView) => renderWidget(<FormaWidget view={view} width={width} height={height} fontScale={screenInfo.fontScale} />);
  try {
    draw(await widgetView());
  } catch {
    if (widgetAction === 'WIDGET_ADDED') draw(idleView); // otherwise the last picture stays
  }
});
