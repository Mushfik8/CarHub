import Foundation
import CarPlay

class CarPlaySearchHandler: NSObject, CPSearchTemplateDelegate {
    
    private var searchResults: [CPListItem] = []
    
    func getTemplate() -> CPSearchTemplate {
        let searchTemplate = CPSearchTemplate()
        searchTemplate.delegate = self
        return searchTemplate
    }
    
    // MARK: - CPSearchTemplateDelegate
    
    func searchTemplate(_ searchTemplate: CPSearchTemplate, updatedSearchText searchText: String, completionHandler: @escaping ([CPListItem]) -> Void) {
        
        // This is called when the user types in the search bar.
        // For voice search, this would be updated automatically by CarPlay's voice input.
        
        if searchText.isEmpty {
            completionHandler([])
            return
        }
        
        // In a real application, you'd send this query to React Native via the Bridge,
        // wait for the response, and then call completionHandler.
        // We'll simulate a delayed response here.
        
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
            
            // Dummy results
            let item1 = CPListItem(text: "Result for: \(searchText)", detailText: "https://example.com")
            item1.handler = { item, completion in
                print("Selected: \(item.text ?? "")")
                NotificationCenter.default.post(name: NSNotification.Name("CarPlayResultTap"), object: nil, userInfo: ["url": "https://example.com/search?q=\(searchText)"])
                completion()
            }
            
            let item2 = CPListItem(text: "Another result", detailText: "Read aloud this snippet")
            item2.handler = { item, completion in
                print("Selected: \(item.text ?? "")")
                NotificationCenter.default.post(name: NSNotification.Name("CarPlayResultTap"), object: nil, userInfo: ["url": "https://example.org"])
                completion()
            }
            
            self.searchResults = [item1, item2]
            completionHandler(self.searchResults)
        }
    }
    
    func searchTemplate(_ searchTemplate: CPSearchTemplate, selectedResult item: CPListItem, completionHandler: @escaping () -> Void) {
        // Handled directly via the item.handler above, but could also be processed here
        completionHandler()
    }
}
