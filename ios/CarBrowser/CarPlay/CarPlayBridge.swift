import Foundation
import React

@objc(CarPlayBridge)
class CarPlayBridge: RCTEventEmitter {
    
    private var isCarPlayConnected = false
    
    override init() {
        super.init()
        setupObservers()
    }
    
    override class func requiresMainQueueSetup() -> Bool {
        return true
    }
    
    override func supportedEvents() -> [String]! {
        return [
            "onCarPlaySearch",
            "onCarPlayBookmarkTap",
            "onCarPlayResultTap"
        ]
    }
    
    private func setupObservers() {
        NotificationCenter.default.addObserver(forName: NSNotification.Name("CarPlaySearchQuery"), object: nil, queue: .main) { [weak self] notification in
            if let query = notification.userInfo?["query"] as? String {
                self?.sendEvent(withName: "onCarPlaySearch", body: ["query": query])
            }
        }
        
        NotificationCenter.default.addObserver(forName: NSNotification.Name("CarPlayBookmarkTap"), object: nil, queue: .main) { [weak self] notification in
            if let url = notification.userInfo?["url"] as? String {
                // Here we send the URL as the bookmarkId just for simplicity in this example
                self?.sendEvent(withName: "onCarPlayBookmarkTap", body: ["bookmarkId": url])
            }
        }
        
        NotificationCenter.default.addObserver(forName: NSNotification.Name("CarPlayResultTap"), object: nil, queue: .main) { [weak self] notification in
            if let url = notification.userInfo?["url"] as? String {
                self?.sendEvent(withName: "onCarPlayResultTap", body: ["url": url])
            }
        }
    }
    
    @objc(isConnected:rejecter:)
    func isConnected(resolve: RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        resolve(isCarPlayConnected)
    }
    
    @objc(updateSearchResults:resolver:rejecter:)
    func updateSearchResults(resultsJson: String, resolve: RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        // Broadcast to CarPlaySceneDelegate or CarPlaySearchHandler
        NotificationCenter.default.post(name: NSNotification.Name("UpdateCarPlaySearchResults"), object: nil, userInfo: ["results": resultsJson])
        resolve(nil)
    }
    
    @objc(updateBookmarks:resolver:rejecter:)
    func updateBookmarks(bookmarksJson: String, resolve: RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        NotificationCenter.default.post(name: NSNotification.Name("UpdateCarPlayBookmarks"), object: nil, userInfo: ["bookmarks": bookmarksJson])
        resolve(nil)
    }
}
