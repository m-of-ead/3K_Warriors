#import <UIKit/UIKit.h>
#import <WebKit/WebKit.h>
@interface App : UIResponder <UIApplicationDelegate>
@end
@implementation App
@end
@interface Scene : UIResponder <UIWindowSceneDelegate,WKScriptMessageHandler,WKNavigationDelegate>
@property(strong,nonatomic) UIWindow *window;
@property(strong,nonatomic) WKWebView *web;
@end
@implementation Scene
-(void)scene:(UIScene*)s willConnectToSession:(UISceneSession*)session options:(UISceneConnectionOptions*)opt {
 self.window=[[UIWindow alloc]initWithWindowScene:(UIWindowScene*)s];UIViewController *vc=[UIViewController new];self.window.rootViewController=vc;
 WKWebViewConfiguration *cfg=[WKWebViewConfiguration new];[cfg.userContentController addScriptMessageHandler:self name:@"result"];
 self.web=[[WKWebView alloc]initWithFrame:vc.view.bounds configuration:cfg];self.web.autoresizingMask=UIViewAutoresizingFlexibleWidth|UIViewAutoresizingFlexibleHeight;self.web.navigationDelegate=self;
 self.web.scrollView.contentInsetAdjustmentBehavior=UIScrollViewContentInsetAdjustmentNever;[vc.view addSubview:self.web];[self.window makeKeyAndVisible];
 NSURL *root=[NSBundle.mainBundle.resourceURL URLByAppendingPathComponent:@"game"];[self.web loadFileURL:[root URLByAppendingPathComponent:@"index.html"] allowingReadAccessToURL:root];
}
-(void)webView:(WKWebView*)w didFinishNavigation:(WKNavigation*)navigation {
 NSString *js=[NSString stringWithContentsOfFile:[NSBundle.mainBundle pathForResource:@"run" ofType:@"js"] encoding:NSUTF8StringEncoding error:nil];
 [w evaluateJavaScript:js completionHandler:nil];
}
-(void)userContentController:(WKUserContentController*)uc didReceiveScriptMessage:(WKScriptMessage*)m {
 NSData *d=[NSJSONSerialization dataWithJSONObject:m.body options:NSJSONWritingPrettyPrinted error:nil];
 [d writeToFile:[NSHomeDirectory() stringByAppendingPathComponent:@"Documents/report.json"] atomically:YES];
}
@end
int main(int argc,char **argv){@autoreleasepool{return UIApplicationMain(argc,argv,nil,NSStringFromClass(App.class));}}
