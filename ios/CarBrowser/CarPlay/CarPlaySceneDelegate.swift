import Foundation
import CarPlay
import UIKit

class CarPlaySceneDelegate: UIResponder, CPTemplateApplicationSceneDelegate {
    
    var interfaceController: CPInterfaceController?
    let searchHandler = CarPlaySearchHandler()
    let bookmarksHandler = CarPlayBookmarks()

    func templateApplicationScene(_ templateApplicationScene: CPTemplateApplicationScene, didConnect interfaceController: CPInterfaceController) {
        self.interfaceController = interfaceController
        
        // Setup initial UI - A TabBar with Search and Bookmarks
        
        // 1. Search Template
        let searchTemplate = searchHandler.getTemplate()
        searchTemplate.tabImage = UIImage(systemName: "magnifyingglass")
        searchTemplate.showsTabBadge = false
        
        // 2. Bookmarks Grid Template
        let bookmarksTemplate = bookmarksHandler.getTemplate()
        bookmarksTemplate.tabImage = UIImage(systemName: "bookmark.fill")
        bookmarksTemplate.showsTabBadge = false
        
        // Create TabBar
        let tabBarTemplate = CPTabBarTemplate(templates: [searchTemplate, bookmarksTemplate])
        
        // Set the root template
        interfaceController.setRootTemplate(tabBarTemplate, animated: true, completion: nil)
        
        // Setup notification observers for when JS sends data back
        setupObservers()
    }

    func templateApplicationScene(_ templateApplicationScene: CPTemplateApplicationScene, didDisconnect interfaceController: CPInterfaceController) {
        self.interfaceController = nil
        NotificationCenter.default.removeObserver(self)
    }
    
    private func setupObservers() {
        // E.g. listen for updated search results from React Native
        NotificationCenter.default.addObserver(forName: NSNotification.Name("UpdateCarPlaySearchResults"), object: nil, queue: .main) { notification in
            // Handle updating the search list (would need to modify search handler to push a list template)
        }
    }
}
